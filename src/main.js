/*
=========================================================
 PROJETO: LABIRINTO DO CONHECIMENTO
 TECNOLOGIAS: JavaScript, Three.js, WebXR e Vite

 OBJETIVO:
 Criar um labirinto virtual que aparece no ambiente real
 através da câmara de um telemóvel compatível com AR.

 Este ficheiro controla:
 1. A criação da cena 3D.
 2. A câmara e o renderizador.
 3. A iluminação.
 4. A construção do labirinto.
 5. A deteção do chão.
 6. O posicionamento do labirinto.
 7. O painel de perguntas.
 8. A seleção das respostas.
=========================================================
*/


// =======================================================
// 1. IMPORTAR AS BIBLIOTECAS NECESSÁRIAS
// =======================================================

// Importamos a biblioteca Three.js.
// Ela permite criar objetos 3D, luzes, câmaras e cenas.
import * as THREE from 'three';

// Importamos o ARButton.
// Este componente cria o botão que inicia a experiência
// de realidade aumentada através do WebXR.
import { ARButton } from 'three/addons/webxr/ARButton.js';

// Importamos o ficheiro CSS do projeto.
// CSS é responsável pela aparência da página.
import './style.css';


// =======================================================
// 2. CRIAR A CENA 3D
// =======================================================

// Uma cena é o espaço onde colocamos todos os objetos 3D.
// Podemos imaginar a cena como um palco de teatro.
const scene = new THREE.Scene();

// Retiramos a cor de fundo da cena.
// Isto é importante porque queremos ver o ambiente real
// captado pela câmara do telemóvel.
scene.background = null;


// =======================================================
// 3. CRIAR A CÂMARA
// =======================================================

// A câmara define a perspetiva utilizada para visualizar
// os objetos virtuais na cena 3D.
//
// PerspectiveCamera recebe quatro valores:
//
// 65  = campo de visão da câmara, em graus.
// window.innerWidth / window.innerHeight = proporção da tela.
// 0.1 = distância mínima de visualização.
// 1000 = distância máxima de visualização.
const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);


// =======================================================
// 4. CRIAR O RENDERIZADOR
// =======================================================

// O renderizador transforma a cena 3D em imagens
// que podem ser apresentadas no ecrã.
//
// antialias: reduz os contornos serrilhados dos objetos.
// alpha: permite que o fundo seja transparente.
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});

// Ativamos o suporte de realidade aumentada.
// XR significa Extended Reality (Realidade Estendida).
renderer.xr.enabled = true;

// Definimos a cor de fundo como transparente.
// O segundo valor, 0, representa transparência total.
renderer.setClearColor(0x000000, 0);

// Adaptamos o renderizador ao tamanho da janela.
renderer.setSize(
  window.innerWidth,
  window.innerHeight
);

// Ajustamos a qualidade da imagem.
// Limitamos o valor a 2 para evitar consumo excessivo
// de recursos nos dispositivos móveis.
renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 2)
);

// Procuramos o elemento HTML com o identificador app.
// Depois colocamos o ecrã 3D dentro desse elemento.
document.querySelector('#app').appendChild(renderer.domElement);


// =======================================================
// 5. CRIAR O BOTÃO DE REALIDADE AUMENTADA
// =======================================================

// Criamos o botão que permite iniciar a experiência AR.
const botaoAR = ARButton.createButton(renderer, {

  // hit-test permite procurar superfícies reais,
// como o chão ou uma mesa, através da câmara.
  requiredFeatures: ['hit-test'],

  // dom-overlay permite apresentar elementos HTML,
// como o painel de perguntas, por cima da imagem da câmara.
  optionalFeatures: ['dom-overlay'],

  // Indicamos que os elementos HTML da página
  // podem aparecer durante a experiência de AR.
  domOverlay: { root: document.body }
});

// Colocamos o botão na página.
document.body.appendChild(botaoAR);


// =======================================================
// 6. CRIAR A ILUMINAÇÃO
// =======================================================

// A iluminação permite visualizar os objetos 3D
// com profundidade e melhor perceção das superfícies.

// HemisphereLight ilumina a cena a partir de duas cores:
// a primeira representa a luz do céu;
// a segunda representa a luz refletida pelo chão.
scene.add(
  new THREE.HemisphereLight(
    0xffffff,
    0x444444,
    2
  )
);

// Criamos uma luz direcional.
// Podemos imaginar esta luz como a luz do Sol.
const luz = new THREE.DirectionalLight(
  0xffffff,
  2
);

// Definimos a posição da luz no espaço 3D.
// Os valores representam X, Y e Z.
luz.position.set(5, 10, 5);

// Adicionamos a luz à cena.
scene.add(luz);


// =======================================================
// 7. CRIAR O GRUPO DO LABIRINTO
// =======================================================

// THREE.Group permite juntar vários objetos 3D
// num único grupo.
//
// Assim, podemos movimentar todo o labirinto
// sem ter de movimentar cada parede separadamente.
const mazeGroup = new THREE.Group();

// O labirinto começa escondido.
// Só será apresentado depois de ser colocado no chão.
mazeGroup.visible = false;

// Adicionamos o grupo à cena.
scene.add(mazeGroup);


// =======================================================
// 8. DEFINIR O MAPA DO LABIRINTO
// =======================================================

// Este mapa representa a estrutura do nosso labirinto.
//
// Cada linha é uma sequência de caracteres.
//
// # representa uma parede.
// . representa um espaço livre.
//
// Exemplo:
// "#.#"
// Significa parede, caminho, parede.
//
// O programa vai ler estes caracteres e construir
// as paredes automaticamente.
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


// =======================================================
// 9. DEFINIR AS DIMENSÕES DAS PAREDES
// =======================================================

// tamanho representa a largura e o comprimento
// de cada bloco de parede, em metros.
const tamanho = 0.12;

// altura representa a altura de cada parede,
// também em metros.
const altura = 0.28;


// =======================================================
// 10. CRIAR OS MATERIAIS DAS PAREDES
// =======================================================

// MeshStandardMaterial define a aparência de um objeto 3D.

// Criamos o material principal das paredes.
const materialParede = new THREE.MeshStandardMaterial({

  // Cor da parede em formato hexadecimal.
  color: 0x123f52,

  // roughness controla a rugosidade.
// Valor próximo de 1 significa uma superfície mais rugosa.
  roughness: 0.85

});

// Criamos outro material para a parte superior das paredes.
const materialTopo = new THREE.MeshStandardMaterial({

  // Cor dourada da parte superior.
  color: 0xe5ae43,

  // Valor menor significa uma superfície menos rugosa.
  roughness: 0.5

});


// =======================================================
// 11. CONSTRUIR AUTOMATICAMENTE AS PAREDES
// =======================================================

// Utilizamos dois ciclos for.
//
// O primeiro percorre as linhas do mapa.
// O segundo percorre as colunas de cada linha.
//
// linha começa em 0 e aumenta até chegar ao fim do mapa.
for (
  let linha = 0;
  linha < mapa.length;
  linha++
) {

  // Percorremos cada posição da linha atual.
  for (
    let coluna = 0;
    coluna < mapa[linha].length;
    coluna++
  ) {

    // Verificamos se a posição atual contém #.
    // Se contiver, significa que devemos criar uma parede.
    if (mapa[linha][coluna] === '#') {

      // Criamos um bloco 3D para representar a parede.
      //
      // BoxGeometry recebe:
      // largura, altura e comprimento.
      const parede = new THREE.Mesh(

        new THREE.BoxGeometry(
          tamanho,
          altura,
          tamanho
        ),

        // Aplicamos o material da parede.
        materialParede
      );

      // Definimos a posição da parede no espaço 3D.
      //
      // X = posição horizontal.
      // Y = altura.
      // Z = profundidade.
      //
      // Subtraímos 11 e 6 para aproximar o centro
      // do labirinto da origem do espaço 3D.
      parede.position.set(

        (coluna - 11) * tamanho,

        altura / 2,

        (linha - 6) * tamanho

      );

      // Adicionamos a parede ao grupo do labirinto.
      mazeGroup.add(parede);


      // -----------------------------------------------
      // CRIAR A PARTE SUPERIOR DA PAREDE
      // -----------------------------------------------

      // Criamos uma pequena peça dourada
      // para colocar na parte superior da parede.
      const topo = new THREE.Mesh(

        new THREE.BoxGeometry(
          tamanho,
          0.02,
          tamanho
        ),

        // Aplicamos o material dourado.
        materialTopo
      );

      // Posicionamos a peça na parte superior da parede.
      topo.position.set(

        (coluna - 11) * tamanho,

        altura + 0.01,

        (linha - 6) * tamanho

      );

      // Adicionamos a peça dourada ao labirinto.
      mazeGroup.add(topo);

    }

  }

}


// =======================================================
// 12. CRIAR O CÍRCULO DE POSICIONAMENTO
// =======================================================

// O reticle é o círculo que aparece quando o sistema
// deteta uma superfície real, como o chão.
//
// Ele indica onde o labirinto poderá ser colocado.
const reticle = new THREE.Mesh(

  // RingGeometry cria um anel.
// 0.07 = raio interior.
// 0.10 = raio exterior.
// 32 = número de segmentos utilizados no círculo.
  new THREE.RingGeometry(
    0.07,
    0.10,
    32
  ),

  // MeshBasicMaterial cria um material que não
// depende da iluminação da cena.
  new THREE.MeshBasicMaterial({

    // Cor verde do círculo.
    color: 0x00ff66,

    // Permite visualizar os dois lados do anel.
    side: THREE.DoubleSide

  })

);

// Rodamos o círculo 90 graus para ficar deitado.
// A rotação é feita em torno do eixo X.
reticle.rotation.x = -Math.PI / 2;

// Desativamos a atualização automática da matriz.
// A matriz será atualizada diretamente com os dados
// recebidos pelo sistema de deteção de superfícies.
reticle.matrixAutoUpdate = false;

// O círculo começa escondido.
reticle.visible = false;

// Adicionamos o círculo à cena.
scene.add(reticle);


// =======================================================
// 13. CONFIGURAR O CONTROLADOR DE TOQUE
// =======================================================

// getController(0) obtém o primeiro controlador XR.
//
// Neste projeto, o controlador representa a interação
// do utilizador com a experiência AR através do toque.
const controller = renderer.xr.getController(0);

// Adicionamos o controlador à cena.
scene.add(controller);


// =======================================================
// 14. CRIAR VARIÁVEIS PARA A DETEÇÃO DO CHÃO
// =======================================================

// hitTestSource guarda a fonte de dados que permite
// procurar superfícies reais através do WebXR.
let hitTestSource = null;

// referenceSpace representa o espaço de referência
// utilizado para interpretar as posições no ambiente.
let referenceSpace = null;

// mazePlaced indica se o labirinto já foi colocado.
//
// false = ainda não foi colocado.
// true = já foi colocado.
let mazePlaced = false;


// =======================================================
// 15. CRIAR O PAINEL DA PRIMEIRA PERGUNTA
// =======================================================

// document.createElement cria um novo elemento HTML.
//
// Neste caso, estamos a criar uma divisão (div)
// que será utilizada como painel de perguntas.
const painelPergunta = document.createElement('div');

// cssText permite definir várias propriedades CSS
// diretamente através de uma única sequência de texto.
painelPergunta.style.cssText = `

  /* Mantém o painel fixo no ecrã. */
  position: fixed;

  /* Coloca o painel a 25 píxeis da parte inferior. */
  bottom: 25px;

  /* Posiciona o painel no centro horizontal. */
  left: 50%;

  /* Corrige a posição para centralizar o painel. */
  transform: translateX(-50%);

  /* O painel ocupa 90% da largura disponível. */
  width: 90%;

  /* Impede que ultrapasse 420 píxeis de largura. */
  max-width: 420px;

  /* Cria espaço entre o conteúdo e as bordas. */
  padding: 20px;

  /* Define um fundo azul-escuro semitransparente. */
  background: rgba(10, 25, 40, 0.95);

  /* Define a cor do texto. */
  color: white;

  /* Cria uma borda dourada. */
  border: 2px solid #e5ae43;

  /* Arredonda os cantos do painel. */
  border-radius: 15px;

  /* Mantém o painel à frente de outros elementos. */
  z-index: 9999;

  /* Define o tipo de letra. */
  font-family: Arial, sans-serif;

  /* Centraliza o texto. */
  text-align: center;

  /* O painel começa escondido. */
  display: none;

  /* Permite receber toques e cliques. */
  pointer-events: auto;

`;


// =======================================================
// 16. INSERIR A PERGUNTA E AS ALTERNATIVAS
// =======================================================

// innerHTML permite inserir conteúdo HTML dentro
// do painel que acabámos de criar.
//
// Aqui colocamos o título, a pergunta e os três botões.
painelPergunta.innerHTML = `

  <!-- Título do desafio. -->
  <h2 style="color:#e5ae43; margin-bottom:15px;">
    Desafio de Angola
  </h2>

  <!-- Texto da pergunta. -->
  <p style="font-size:18px; margin-bottom:18px;">
    Em que data Angola proclamou a sua independência?
  </p>

  <!-- Área que contém as alternativas. -->
  <div id="alternativas">

    <!-- Alternativa A. -->
    <button data-resposta="A" class="opcao-pergunta">
      A) 4 de Fevereiro de 1961
    </button>

    <!-- Alternativa B: resposta correta. -->
    <button data-resposta="B" class="opcao-pergunta">
      B) 11 de Novembro de 1975
    </button>

    <!-- Alternativa C. -->
    <button data-resposta="C" class="opcao-pergunta">
      C) 25 de Maio de 1975
    </button>

  </div>

  <!-- Área onde aparecerá a mensagem de resultado. -->
  <p id="mensagem-pergunta" style="margin-top:12px;"></p>

`;

// Colocamos o painel no documento HTML.
// Sem esta instrução, o painel existiria em memória,
// mas não apareceria na página.
document.body.appendChild(painelPergunta);


// =======================================================
// 17. DEFINIR A APARÊNCIA DOS BOTÕES
// =======================================================

// Criamos um elemento HTML do tipo style.
// Ele permite adicionar regras CSS à página.
const estiloBotoes = document.createElement('style');

// textContent recebe o código CSS que será aplicado.
estiloBotoes.textContent = `

  /* Estilo normal de cada alternativa. */
  .opcao-pergunta {

    /* Cada botão ocupa uma linha. */
    display: block;

    /* O botão ocupa toda a largura disponível. */
    width: 100%;

    /* Espaço interno do botão. */
    padding: 13px;

    /* Espaço entre os botões. */
    margin: 9px 0;

    /* Borda dourada. */
    border: 1px solid #e5ae43;

    /* Cantos arredondados. */
    border-radius: 8px;

    /* Fundo azul-escuro. */
    background: #123f52;

    /* Texto branco. */
    color: white;

    /* Tamanho do texto. */
    font-size: 15px;

    /* Mostra o cursor de clique. */
    cursor: pointer;

  }

  /* Aparência enquanto o botão está pressionado. */
  .opcao-pergunta:active {

    background: #245e72;

  }

`;

// Adicionamos as regras CSS ao cabeçalho da página.
document.head.appendChild(estiloBotoes);


// =======================================================
// 18. CONTROLAR A ABERTURA DO PAINEL
// =======================================================

// respostaSelecionada guarda a letra da alternativa
// escolhida pelo utilizador.
let respostaSelecionada = null;

// perguntaRespondida controla se a resposta correta
// já foi dada.
//
// false = ainda não foi respondida corretamente.
// true = já foi respondida corretamente.
let perguntaRespondida = false;


// Criamos uma função chamada mostrarPergunta.
//
// Uma função é um conjunto de instruções que podemos
// executar sempre que precisarmos.
function mostrarPergunta() {

  // Permitimos responder novamente quando o painel abrir.
  perguntaRespondida = false;

  // Limpamos a resposta anterior.
  respostaSelecionada = null;

  // Procuramos o elemento onde aparecem as mensagens.
  const mensagem = document.getElementById(
    'mensagem-pergunta'
  );

  // Apagamos a mensagem anterior.
  mensagem.textContent = '';

  // Procuramos todos os botões das alternativas.
  painelPergunta.querySelectorAll('.opcao-pergunta')
    .forEach(opcao => {

      // Permitimos novamente os cliques.
      opcao.disabled = false;

      // Restauramos a opacidade normal.
      opcao.style.opacity = '1';

      // Restauramos o fundo azul.
      opcao.style.background = '#123f52';

      // Restauramos a cor branca do texto.
      opcao.style.color = 'white';

      // Restauramos a borda dourada.
      opcao.style.border = '2px solid #e5ae43';

    });

  // Torna o painel visível.
  painelPergunta.style.display = 'block';

}


// =======================================================
// 19. REGISTAR E VERIFICAR A ALTERNATIVA ESCOLHIDA
// =======================================================

// Procuramos todos os botões que possuem a classe
// opcao-pergunta.
//
// forEach percorre cada botão encontrado.
painelPergunta.querySelectorAll('.opcao-pergunta')
  .forEach(botao => {

    // addEventListener permite detetar acontecimentos.
    //
    // Neste caso, queremos saber quando alguém clica
    // ou toca num botão.
    botao.addEventListener('click', () => {

      // Se a pergunta já foi respondida corretamente,
      // ignoramos novos cliques.
      if (perguntaRespondida) return;

      // Guardamos a letra da alternativa escolhida.
      //
      // dataset.resposta lê o valor de data-resposta
      // definido no HTML de cada botão.
      respostaSelecionada = botao.dataset.resposta;


      // -------------------------------------------------
      // 19.1. LIMPAR O DESTAQUE ANTERIOR
      // -------------------------------------------------

      // Percorremos novamente todos os botões.
      painelPergunta.querySelectorAll('.opcao-pergunta')
        .forEach(opcao => {

          // Restauramos o fundo azul.
          opcao.style.background = '#123f52';

          // Restauramos o texto branco.
          opcao.style.color = 'white';

          // Restauramos a borda dourada.
          opcao.style.border = '2px solid #e5ae43';

        });


      // -------------------------------------------------
      // 19.2. DESTACAR A ALTERNATIVA CLICADA
      // -------------------------------------------------

      // O botão escolhido recebe um fundo dourado.
      botao.style.background = '#e5ae43';

      // O texto passa a ser preto.
      botao.style.color = '#000';

      // A borda fica branca e mais grossa.
      botao.style.border = '3px solid white';


      // Procuramos a área destinada às mensagens.
      const mensagem = document.getElementById(
        'mensagem-pergunta'
      );


      // -------------------------------------------------
      // 19.3. VERIFICAR SE A RESPOSTA ESTÁ CORRETA
      // -------------------------------------------------

      // Comparamos a alternativa escolhida com B.
      //
      // B é a resposta correta desta primeira pergunta.
      if (respostaSelecionada === 'B') {
        // Indicamos que a pergunta foi respondida.
        perguntaRespondida = true;

        // Apresentamos a mensagem de sucesso.
        mensagem.textContent =
          'Resposta correta! Podes continuar.';

        // Desativamos todos os botões para impedir
        // que sejam selecionados novamente.
        painelPergunta.querySelectorAll('.opcao-pergunta')
          .forEach(opcao => {

            opcao.disabled = true;

          });

        // setTimeout executa uma instrução depois
        // de determinado período de tempo.
        //
        // 1000 significa 1000 milissegundos,
        // ou seja, 1 segundo.
        setTimeout(() => {

          // Escondemos o painel de perguntas.
          painelPergunta.style.display = 'none';

        }, 1000);

      } else {

        // Se a alternativa não for B, mostramos
        // uma mensagem de resposta incorreta.
        mensagem.textContent =
          'Resposta incorreta. Tenta novamente.';

      }

    });

  });


// =======================================================
// 20. INICIAR A DETEÇÃO DO CHÃO
// =======================================================

// addEventListener aguarda que aconteça um evento.
//
// sessionstart acontece quando a sessão de realidade
// aumentada começa.
renderer.xr.addEventListener(
  'sessionstart',
  async () => {

    // Obtemos a sessão XR que está ativa.
    const session = renderer.xr.getSession();

    // Reiniciamos o estado do posicionamento.
    mazePlaced = false;

    // Escondemos o labirinto.
    mazeGroup.visible = false;

    // Escondemos o círculo de posicionamento.
    reticle.visible = false;

    // try permite executar código que pode produzir erros.
    try {

      // Solicitamos um espaço de referência relacionado
      // com a posição do observador, ou seja, do utilizador.
      const viewerSpace =
        await session.requestReferenceSpace('viewer');

      // Solicitamos ao WebXR uma fonte de deteção
      // de superfícies reais.
      //
      // Esta fonte será utilizada para procurar
      // possíveis locais onde colocar o labirinto.
      hitTestSource = await session.requestHitTestSource({

        space: viewerSpace

      });

      // Obtemos o espaço de referência utilizado
      // pelo renderizador XR.
      referenceSpace = renderer.xr.getReferenceSpace();

    } catch (erro) {

      // Se ocorrer algum problema na deteção,
      // apresentamos o erro na consola do navegador.
      console.error('Erro ao procurar o chão:', erro);

    }

  }
);


// =======================================================
// 21. COLOCAR O LABIRINTO NO CHÃO
// =======================================================

// O evento select é ativado quando o utilizador
// realiza uma ação de seleção no controlador XR.
//
// Aqui, utilizamos o toque para colocar o labirinto.
controller.addEventListener('select', () => {

  // Verificamos duas condições:
  //
  // 1. Se o círculo não estiver visível, não fazemos nada.
  // 2. Se o labirinto já estiver colocado, não o colocamos
  //    novamente.
  if (!reticle.visible || mazePlaced) return;

  // Copiamos a posição do círculo para o labirinto.
  mazeGroup.position.setFromMatrixPosition(
    reticle.matrix
  );

  // Copiamos também a orientação do círculo.
  // Assim, o labirinto fica alinhado com a superfície.
  mazeGroup.quaternion.setFromRotationMatrix(
    reticle.matrix
  );

  // Tornamos o labirinto visível.
  mazeGroup.visible = true;

  // Indicamos que o labirinto já foi colocado.
  mazePlaced = true;

  // Escondemos o círculo de posicionamento.
  reticle.visible = false;

  // Abrimos o painel da primeira pergunta.
  mostrarPergunta();

});


// =======================================================
// 22. ATUALIZAR A REALIDADE AUMENTADA
// =======================================================

// setAnimationLoop cria um ciclo de atualização contínuo.
//
// Este ciclo é executado repetidamente enquanto
// a experiência de realidade aumentada está ativa.
//
// timestamp representa o tempo da atualização.
// frame contém os dados do quadro XR atual.
renderer.setAnimationLoop((timestamp, frame) => {

  // Só procuramos superfícies se:
  // - existir um quadro XR;
  // - existir uma fonte de deteção;
  // - existir um espaço de referência;
  // - o labirinto ainda não tiver sido colocado.
  if (
    frame &&
    hitTestSource &&
    referenceSpace &&
    !mazePlaced
  ) {

    // Procuramos os resultados da deteção de superfícies.
    const resultados = frame.getHitTestResults(
      hitTestSource
    );

    // Verificamos se foi encontrada alguma superfície.
    if (resultados.length > 0) {

      // Obtemos a posição e orientação da superfície.
      const pose = resultados[0].getPose(
        referenceSpace
      );

      // Confirmamos que a posição foi encontrada.
      if (pose) {

        // Mostramos o círculo verde.
        reticle.visible = true;

        // Atualizamos a matriz do círculo com a posição
        // e orientação fornecidas pelo WebXR.
        reticle.matrix.fromArray(
          pose.transform.matrix
        );

      }

    } else {

      // Se não existir nenhuma superfície detetada,
      // escondemos o círculo.
      reticle.visible = false;

    }

  }

  // Renderizamos a cena.
  // Isto atualiza a imagem apresentada no ecrã.
  renderer.render(scene, camera);

});


// =======================================================
// 23. TERMINAR A SESSÃO DE REALIDADE AUMENTADA
// =======================================================

// sessionend acontece quando a sessão AR termina.
renderer.xr.addEventListener(
  'sessionend',
  () => {

    // Limpamos a fonte de deteção.
    hitTestSource = null;

    // Limpamos o espaço de referência.
    referenceSpace = null;

    // Indicamos que o labirinto já não está colocado.
    mazePlaced = false;

    // Escondemos o labirinto.
    mazeGroup.visible = false;

    // Escondemos o círculo.
    reticle.visible = false;

  }
);


// =======================================================
// 24. ADAPTAR O PROJETO AO TAMANHO DO ECRÃ
// =======================================================

// resize acontece quando o tamanho da janela muda.
//
// Por exemplo, quando o utilizador roda o telemóvel
// ou altera o tamanho da janela do navegador.
window.addEventListener('resize', () => {

  // Atualizamos a proporção da câmara.
  camera.aspect =
    window.innerWidth / window.innerHeight;

  // Atualizamos a projeção da câmara.
  camera.updateProjectionMatrix();

  // Adaptamos o renderizador ao novo tamanho.
  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

});