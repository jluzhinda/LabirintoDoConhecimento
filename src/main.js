import * as THREE from 'three';
import { ARButton } from 'three/addons/webxr/ARButton.js';
import './style.css';




/* CRIAR A CENA */

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101827);



/* CRIAR A CAMERA */

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(28, 32, 35);
camera.lookAt(0, 0, 0);


/* CRIAR O RENDERIZADOR */

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
}); 

//ACTIVAR O SUPORTE A REALIDADE AUMENTADA
renderer.xr.enabled = true;

renderer.setSize(window.innerWidth,window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

document.querySelector('#app').appendChild(renderer.domElement);
const botaoAR = ARButton.createButton(renderer, {
    requiredFeatures: ['hit-test'],
    optionalFeatures: ['dom-overlay'],
    domOverlay: {
      root: document.body
    }
})
//ADICIONAR O BOTAO A PAGINA
document.body.appendChild(botaoAR);


/* ILUMINACAO */

const luzAmbiente = new THREE.AmbientLight(0xffffff, 1.0);
scene.add(luzAmbiente);

const luzPrincipal = new THREE.DirectionalLight(0xffffff, 2.0);
luzPrincipal.position.set(5, 12, 8);
scene.add(luzPrincipal);


/* CRIAR O CHAO */

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(65, 35),
  new THREE.MeshStandardMaterial({
    color: 0x183b32,
    roughness: 0.9,
    metalness: 0.0

  })
)

chao.rotation.x = -Math.PI / 2;
chao.position.y = -0.05;
scene.add(chao);


/* DESENHAR O LABIRINTO */

const mapa = [

  //saida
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
   "##........##..#.##....", // Entrada
   "##.#########.#########"
];

const tamanho = 1.8;
const altura = 1.56;

const materialParede = new THREE.MeshStandardMaterial({
  color: 0x123f52,
  roughness: 0.85,
  metalness: 0.0
});

const materialTopo = new THREE.MeshStandardMaterial({
  color: 0xe5ae43,
  roughness: 0.5,
  metalness: 0.2
});

for(let linha = 0; linha < mapa.length; linha++){
  for(let coluna = 0; coluna < mapa[linha].length; coluna++){
        if(mapa[linha][coluna] == '#'){
            const parede = new THREE.Mesh(new THREE.BoxGeometry(tamanho, altura, tamanho), materialParede);
            parede.position.set(
              (coluna-5) * tamanho,
              altura /2,
              (linha-5) * tamanho
            );
            scene.add(parede);
            const topo = new THREE.Mesh(new THREE.BoxGeometry(
              tamanho,
              0.06,
              tamanho
            ),
            materialTopo
          );
          topo.position.set(
            (coluna-5) * tamanho,
            altura + 0.06,
            (linha-5) * tamanho
          );
          scene.add(topo);
        }
  }

}

/* GRELHA DE REFERENCIA */

const grelha = new THREE.GridHelper(
  0,
  0,
  0x668b7d,
  0x294c40
);

scene.add(grelha);


/* ACTUALIZAR A IMAGEM */

function animar(){
   requestAnimationFrame(animar);
   renderer.render(scene, camera);
}

animar();


/* ADAPTAR AO TAMANHO DA JANELA */

window.addEventListener('resize', () =>{

camera.aspect = window.innerWidth / innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(window.innerWidth, window.innerHeight);

})


