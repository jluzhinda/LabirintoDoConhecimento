import * as THREE from 'three';
import { ARButton } from 'three/addons/webxr/ARButton.js';
import './style.css';
// 1. CRIAR A CENA
const scene = new THREE.Scene();
scene.background = null;
// 2. CRIAR A CAMERA
const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
// 3. CRIAR O RENDERIZADOR
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});
renderer.xr.enabled = true;
renderer.setClearColor(0x000000, 0);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.querySelector('#app').appendChild(renderer.domElement);
// 4. BOTAO DE REALIDADE AUMENTADA
const botaoAR = ARButton.createButton(renderer, {
  requiredFeatures: ['hit-test'],
  optionalFeatures: ['dom-overlay'],
  domOverlay: { root: document.body }
});
document.body.appendChild(botaoAR);
// 5. ILUMINACAO
scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2));
const luz = new THREE.DirectionalLight(0xffffff, 2);
luz.position.set(5, 10, 5);
scene.add(luz);
// 6. CRIAR O LABIRINTO
const mazeGroup = new THREE.Group();
mazeGroup.visible = false;
scene.add(mazeGroup);
const mapa = [
  "#.#####.############.#",
  "#...#.....#..........#",
  "###.#####.#.###.##.###",
  "....#...#...#...##.#..",
  "#.###.#.#.###.#....#.#",
  "#.....#...#...#.####.#",
  "###.#####.#.###....#.#",
  "#...##..#.#.....##.#.#",
  "#.####.####.###.##.#.#",
  "#...#.........#.##...#",
  "#########.###.#....###",
  "##........##..#.##....",
  "##.#########.#########"
];
const tamanho = 0.12;
const altura = 0.28;
const materialParede = new THREE.MeshStandardMaterial({
  color: 0x123f52,
  roughness: 0.85
});
const materialTopo = new THREE.MeshStandardMaterial({
  color: 0xe5ae43,
  roughness: 0.5
});
for (let linha = 0; linha < mapa.length; linha++) {
  for (let coluna = 0; coluna < mapa[linha].length; coluna++) {
    if (mapa[linha][coluna] === '#') {
      const parede = new THREE.Mesh(
        new THREE.BoxGeometry(tamanho, altura, tamanho),
        materialParede
      );
      parede.position.set(
        (coluna - 11) * tamanho,
        altura / 2,
        (linha - 6) * tamanho
      );
      mazeGroup.add(parede);
      const topo = new THREE.Mesh(
        new THREE.BoxGeometry(tamanho, 0.02, tamanho),
        materialTopo
      );
      topo.position.set(
        (coluna - 11) * tamanho,
        altura + 0.01,
        (linha - 6) * tamanho
      );
      mazeGroup.add(topo);
    }
  }
}
// 7. CIRCULO DE POSICIONAMENTO
const reticle = new THREE.Mesh(
  new THREE.RingGeometry(0.07, 0.10, 32),
  new THREE.MeshBasicMaterial({
    color: 0x00ff66,
    side: THREE.DoubleSide
  })
);
reticle.rotation.x = -Math.PI / 2;
reticle.matrixAutoUpdate = false;
reticle.visible = false;
scene.add(reticle);
// 8. CONTROLADOR DE TOQUE
const controller = renderer.xr.getController(0);
scene.add(controller);
let hitTestSource = null;
let referenceSpace = null;
let mazePlaced = false;
// 9.1. CRIAR O PAINEL DA PRIMEIRA PERGUNTA
const painelPergunta = document.createElement('div');

painelPergunta.style.cssText = `
  position: fixed;
  bottom: 25px;
  left: 50%;
  transform: translateX(-50%);
  width: 90%;
  max-width: 420px;
  padding: 20px;
  background: rgba(10, 25, 40, 0.95);
  color: white;
  border: 2px solid #e5ae43;
  border-radius: 15px;
  z-index: 9999;
  font-family: Arial, sans-serif;
  text-align: center;
  display: none;
  pointer-events: auto;
`;

painelPergunta.innerHTML = `
  <h2 style="color:#e5ae43; margin-bottom:15px;">
    Desafio de Angola
  </h2>

  <p style="font-size:18px; margin-bottom:18px;">
    Em que data Angola proclamou a sua independência?
  </p>

  <div id="alternativas">
    <button data-resposta="A" class="opcao-pergunta">
      A) 4 de Fevereiro de 1961
    </button>

    <button data-resposta="B" class="opcao-pergunta">
      B) 11 de Novembro de 1975
    </button>

    <button data-resposta="C" class="opcao-pergunta">
      C) 25 de Maio de 1975
    </button>
  </div>

  <p id="mensagem-pergunta" style="margin-top:12px;"></p>
`;

document.body.appendChild(painelPergunta);

// ESTILO DOS BOTÕES
const estiloBotoes = document.createElement('style');

estiloBotoes.textContent = `
  .opcao-pergunta {
    display: block;
    width: 100%;
    padding: 13px;
    margin: 9px 0;
    border: 1px solid #e5ae43;
    border-radius: 8px;
    background: #123f52;
    color: white;
    font-size: 15px;
    cursor: pointer;
  }

  .opcao-pergunta:active {
    background: #245e72;
  }
`;

document.head.appendChild(estiloBotoes);

// MOSTRAR E CONTROLAR A PERGUNTA

let respostaSelecionada = null;
let perguntaRespondida = false;

function mostrarPergunta() {
  perguntaRespondida = false;
  respostaSelecionada = null;

  const mensagem = document.getElementById('mensagem-pergunta');

  mensagem.textContent = '';

  painelPergunta.querySelectorAll('.opcao-pergunta').forEach(opcao => {
    opcao.disabled = false;
    opcao.style.opacity = '1';
    opcao.style.background = '#123f52';
    opcao.style.color = 'white';
    opcao.style.border = '2px solid #e5ae43';
  });

  painelPergunta.style.display = 'block';
}

// REGISTAR E VERIFICAR A ALTERNATIVA
painelPergunta.querySelectorAll('.opcao-pergunta').forEach(botao => {

  botao.addEventListener('click', () => {

    if (perguntaRespondida) return;

    respostaSelecionada = botao.dataset.resposta;

    // LIMPAR O DESTAQUE ANTERIOR
    painelPergunta.querySelectorAll('.opcao-pergunta').forEach(opcao => {
      opcao.style.background = '#123f52';
      opcao.style.color = 'white';
      opcao.style.border = '2px solid #e5ae43';
    });

    // DESTACAR A ALTERNATIVA CLICADA
    botao.style.background = '#e5ae43';
    botao.style.color = '#000';
    botao.style.border = '3px solid white';

    const mensagem = document.getElementById('mensagem-pergunta');

    if (respostaSelecionada === 'B') {

      perguntaRespondida = true;

      mensagem.textContent = 'Resposta correta! Podes continuar.';

      painelPergunta.querySelectorAll('.opcao-pergunta').forEach(opcao => {
        opcao.disabled = true;
      });

      setTimeout(() => {
        painelPergunta.style.display = 'none';
      }, 1000);

    } else {

      mensagem.textContent = 'Resposta incorreta. Tenta novamente.';

    }

  });

});

// 9. INICIAR A DETECAO DO CHAO
renderer.xr.addEventListener('sessionstart', async () => {
  const session = renderer.xr.getSession();
  mazePlaced = false;
  mazeGroup.visible = false;
  reticle.visible = false;
  
  try {
    const viewerSpace = await session.requestReferenceSpace('viewer');
    hitTestSource = await session.requestHitTestSource({
      space: viewerSpace
    });
    referenceSpace = renderer.xr.getReferenceSpace();
  } catch (erro) {
    console.error('Erro ao procurar o chão:', erro);
  }
});
// 10. COLOCAR O LABIRINTO AO TOCAR
controller.addEventListener('select', () => {
  if (!reticle.visible || mazePlaced) return;
  mazeGroup.position.setFromMatrixPosition(reticle.matrix);
  mazeGroup.quaternion.setFromRotationMatrix(reticle.matrix);
  mazeGroup.visible = true;
  mazePlaced = true;
  reticle.visible = false;
  mostrarPergunta();
});
// 11. ATUALIZAR A REALIDADE AUMENTADA
renderer.setAnimationLoop((timestamp, frame) => {
  if (frame && hitTestSource && referenceSpace && !mazePlaced) {
    const resultados = frame.getHitTestResults(hitTestSource);
    if (resultados.length > 0) {
      const pose = resultados[0].getPose(referenceSpace);
      if (pose) {
        reticle.visible = true;
        reticle.matrix.fromArray(pose.transform.matrix);
      }
    } else {
      reticle.visible = false;
    }
  }
  renderer.render(scene, camera);
});
// 12. TERMINAR A SESSAO
renderer.xr.addEventListener('sessionend', () => {
  hitTestSource = null;
  referenceSpace = null;
  mazePlaced = false;
  mazeGroup.visible = false;
  reticle.visible = false;
});
// 13. ADAPTAR A TELA
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});