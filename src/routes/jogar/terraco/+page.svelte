<script lang="ts">
  // ===== IMPORTAÇÕES =====
  // onMount: roda uma função assim que a página aparece na tela
  import { onMount } from 'svelte';

  // ===== TIPOS =====
  // Personagem: os únicos nomes que podem falar nesta cena
  type Personagem = 'jose' | 'marina' | 'vilao';

  // Fala: o formato de cada linha do diálogo (quem fala + o que diz)
  interface Fala {
    falante: Personagem;
    texto: string;
  }

  // ===== VARIÁVEIS DO DIÁLOGO =====
  // fase: número da fala atual na lista dialogoFinal (começa em 0)
  let fase: number = 0;
  // estiloBalao: define a cor do balão (jose, marina ou vilao)
  let estiloBalao: Personagem = 'jose';
  // texto: a frase mostrada dentro do balão
  let texto: string = '';
  // dialogoAberto: true mostra o balão, false esconde
  let dialogoAberto: boolean = false;
  // avatarAtual: qual foto aparece ao lado do balão
  let avatarAtual: Personagem = 'jose';

  // ===== VARIÁVEIS DO COMBATE =====
  // miniGameAtivo: true enquanto o jogador pode mirar e atirar
  let miniGameAtivo: boolean = false;
  // podeAtirar: impede dois tiros seguidos
  let podeAtirar: boolean = true;
  // acertou: true quando o tiro pega na cabeça (vitória)
  let acertou: boolean = false;
  // gameOver: true quando o tiro erra (derrota)
  let gameOver: boolean = false;

  // ===== ELEMENTOS DA TELA =====
  // Guardam referências aos elementos HTML (ligadas com bind:this lá embaixo)
  // cenarioEl: a área do jogo; zonaCabecaEl: a hitbox da cabeça do vilão
  let cenarioEl: HTMLDivElement;
  let zonaCabecaEl: HTMLDivElement;

  // ===== POSIÇÃO DA MIRA =====
  // miraX e miraY: posição da mira dentro do cenário (usada no style da mira)
  let miraX: number = 0;
  let miraY: number = 0;
  // miraClientX e miraClientY: posição da mira na janela (usada para ver se acertou)
  let miraClientX: number = 0;
  let miraClientY: number = 0;
  // miraTravada: true congela a mira enquanto o mouse está sobre o botão "Fogo!"
  let miraTravada: boolean = false;

  // ===== ROTEIRO DO DIÁLOGO =====
  // Lista com todas as falas, na ordem em que aparecem
  const dialogoFinal: Fala[] = [
    { falante: 'jose', texto: 'Parado aí, malfeitor.' },
    { falante: 'marina', texto: 'José, você finalmente chegou! Por favor, me ajude!' },
    { falante: 'vilao', texto: 'Pardinhos... vocês dois aí. Quanto tempo, José.' },
    { falante: 'jose', texto: 'Estou sem tempo para conversa. Solte ela.' },
    { falante: 'vilao', texto: 'Hahaha... e você vai fazer o quê?' },
    { falante: 'jose', texto: 'Eu só preciso de uma bala.' },
    { falante: 'vilao', texto: 'Você não tem peito pra isso, detetive.' },
    { falante: 'jose', texto: 'Quer apostar?' }
  ];

  // ===== QUANDO A PÁGINA CARREGA =====
  // Assim que o terraço aparece, começa a cena
  onMount((): void => {
    iniciarCena();
  });

  // Zera tudo e mostra a primeira fala
  function iniciarCena(): void {
    fase = 0;
    dialogoAberto = true;
    miniGameAtivo = false;
    acertou = false;
    gameOver = false;
    mostrarFala();
  }

  // Mostra a fala da posição "fase". Se as falas acabaram, começa o combate
  function mostrarFala(): void {
    if (fase < dialogoFinal.length) {
      const falaAtual: Fala = dialogoFinal[fase];
      texto = falaAtual.texto;
      estiloBalao = falaAtual.falante;
      avatarAtual = falaAtual.falante;
      dialogoAberto = true;
    } else {
      dialogoAberto = false;
      iniciarMiniGame();
    }
  }

  // Botão "Prosseguir": passa para a próxima fala
  function avancarDialogo(): void {
    if (!dialogoAberto) return;
    fase++;
    mostrarFala();
  }

  // ===== COMBATE =====
  // Liga o combate e coloca a mira no centro do cenário
  function iniciarMiniGame(): void {
    // getBoundingClientRect: pega a posição e o tamanho do cenário na janela
    const area: DOMRect = cenarioEl.getBoundingClientRect();

    miraX = area.width / 2;
    miraY = area.height / 2;
    miraClientX = area.left + miraX;
    miraClientY = area.top + miraY;

    podeAtirar = true;
    miraTravada = false;
    miniGameAtivo = true;
  }

  // Chamada sempre que o mouse se mexe sobre o cenário: a mira segue o mouse
  function moverMira(event: MouseEvent): void {
    // Não mexe a mira fora do combate ou com o mouse em cima do botão "Fogo!"
    if (!miniGameAtivo || miraTravada) return;

    const area: DOMRect = cenarioEl.getBoundingClientRect();
    // Posição na janela (para o teste de acerto)
    miraClientX = event.clientX;
    miraClientY = event.clientY;
    // Posição dentro do cenário (para desenhar a mira)
    miraX = event.clientX - area.left;
    miraY = event.clientY - area.top;
  }

  // Clique do mouse no cenário: atira onde o mouse está
  function cliqueNoCenario(event: MouseEvent): void {
    if (!miniGameAtivo) return;
    atirarEm(event.clientX, event.clientY);
  }

  // Atira onde a mira está agora (usada pelo botão "Fogo!" e pelo teclado)
  function atirarNaMira(): void {
    atirarEm(miraClientX, miraClientY);
  }

  // Teclado: Espaço ou Enter também atiram
  function teclaPressionada(event: KeyboardEvent): void {
    if (!miniGameAtivo) return;
    if (event.code === 'Space' || event.code === 'Enter') {
      event.preventDefault();
      atirarNaMira();
    }
  }

  // Faz o tiro: confere se o ponto (x, y) está dentro da hitbox da cabeça
  function atirarEm(x: number, y: number): void {
    if (!miniGameAtivo || !podeAtirar) return;
    podeAtirar = false;

    // Pega a posição e o tamanho da hitbox da cabeça na janela
    const zona: DOMRect = zonaCabecaEl.getBoundingClientRect();
    // true somente se o tiro caiu dentro do retângulo da cabeça
    const acertouCabeca: boolean =
      x >= zona.left && x <= zona.right && y >= zona.top && y <= zona.bottom;

    // Encerra o combate e abre o balão com o resultado
    miniGameAtivo = false;
    dialogoAberto = true;

    if (acertouCabeca) {
      // Vitória
      acertou = true;
      estiloBalao = 'jose';
      avatarAtual = 'jose';
      texto = 'O tiro ecoa! O vilão cai. Marina está salva! Você venceu, detetive!';
    } else {
      // Game Over
      gameOver = true;
      estiloBalao = 'vilao';
      avatarAtual = 'vilao';
      texto = "'Errou, detetive! A sua hora chegou!' (Fim de jogo)";
    }
  }

  // Volta ao menu recarregando a página (isso também esvazia o inventário)
  function voltarMenu(): void {
    window.location.href = '/';
  }
</script>

<!-- Escuta o teclado na janela inteira (para Espaço/Enter atirarem) -->
<svelte:window on:keydown={teclaPressionada} />

<!-- ===== TELA DO JOGO ===== -->
<div class="tela">
  <!-- cenario: área do jogo.
       - class "mirando" é adicionada durante o combate (esconde o cursor do mouse)
       - bind:this guarda o elemento na variável cenarioEl
       - on:mousemove move a mira; on:click atira -->
  <div
    class="cenario {miniGameAtivo ? 'mirando' : ''}"
    role="presentation"
    bind:this={cenarioEl}
    on:mousemove={moverMira}
    on:click={cliqueNoCenario}
  >
    <!-- Imagem de fundo do terraço -->
    <img src="/images/terraco.jpeg" class="fundo" alt="Terraço" />

    <!-- Hitbox da cabeça do vilão (tamanho e posição definidos no CSS) -->
    <div class="zona-cabeca-vilao" bind:this={zonaCabecaEl}></div>

    <!-- Balão de fala: aparece quando dialogoAberto for true -->
	{#if dialogoAberto && !gameOver && !acertou}
      <div class="container-dialogo">
        <!-- Foto de quem está falando -->
        <div class="personagem-wrapper">
          {#if avatarAtual === 'jose'}
            <img src="/images/Josédp.png" alt="José" class="finn-img" />
          {:else if avatarAtual === 'marina'}
            <img src="/images/marina.png" alt="Marina" class="finn-img" />
          {:else if avatarAtual === 'vilao'}
            <img src="/images/batista.png" alt="Batista" class="finn-img" />
          {/if}
        </div>
        <div class="balao-container">
          <!-- Texto da fala, com a cor do personagem -->
          <div class="balao-css {estiloBalao}"><p>{texto}</p></div>
          <!-- "Prosseguir" some nas telas de vitória e game over.
               stopPropagation impede que este clique vire um tiro -->
          {#if !acertou && !gameOver}
            <button class="btn-avancar" on:click|stopPropagation={avancarDialogo}>Prosseguir</button>
          {/if}
        </div>
      </div>
    {/if}

    <!-- Combate: mira e botão de tiro, só durante o minigame -->
    {#if miniGameAtivo}
      <div class="tela-minigame">
        <!-- A mira. O style só muda a posição, calculada no TypeScript -->
        <div class="mira" style="left: {miraX}px; top: {miraY}px;"></div>
        <!-- Botão "Fogo!": congela a mira enquanto o mouse está sobre ele -->
      
      </div>
    {/if}

    <!-- Tela de vitória -->
        <!-- Tela de vitória: título dourado, mensagem e botão dourado para voltar ao menu -->
    {#if acertou}
      <div class="final-container final-vitoria">
        <h1>VITÓRIA!</h1>
        <p>O tiro ecoa! O vilão cai e Marina está salva. Você venceu, detetive!</p>
        <!-- btn-vitoria: estilo dourado definido no jogar.css.
             stopPropagation evita que o clique vire um tiro -->
        <button class="btn-vitoria" on:click|stopPropagation={voltarMenu}>Menu Principal</button>
      </div>
    {/if}

    <!-- Tela de game over: título vermelho, mensagem e botão vermelho para voltar ao menu -->
    {#if gameOver}
      <div class="final-container final-gameover">
        <h1>GAME OVER</h1>
        <p>O vilão foi mais rápido...</p>
        <button class="btn-gameover" on:click|stopPropagation={voltarMenu}>Menu Principal</button>
      </div>
    {/if}
  </div>
</div>