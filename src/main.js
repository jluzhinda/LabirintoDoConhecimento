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