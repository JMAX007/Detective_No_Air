<script lang="ts">
  // ===== IMPORTAÇÕES =====
  // onMount: roda uma função assim que a página aparece na tela
  import { onMount } from 'svelte';
  // goto: troca de página (de uma sala para outra)
  import { goto } from '$app/navigation';

  // ===== TIPOS =====
  // Falante: quem pode falar nesta sala
  type Falante = 'jose' | 'narrador';

  // Fala: o formato de cada linha de diálogo (quem fala + o que diz)
  interface Fala {
    falante: Falante;
    texto: string;
  }

  // ===== VARIÁVEIS DA PÁGINA =====
  // texto: a frase mostrada no balão
  let texto: string = '';
  // falante: define a cor do balão e se a foto do José aparece
  let falante: Falante = 'narrador';
  // dialogoAberto: true mostra o balão, false esconde
  let dialogoAberto: boolean = false;
  // filaDeFalas: falas que ainda vão aparecer, uma a cada clique no X
  let filaDeFalas: Fala[] = [];

  // ===== QUANDO A PÁGINA CARREGA =====
  // Ao entrar no quarto, o Narrador abre o jogo e depois o José acorda
  onMount((): void => {
    iniciarFalas([
      { falante: 'narrador', texto: 'Madrugada em Olinda. Lá fora, a névoa engole os postes. Sobre a mesa, um papel dobrado espera por quem tiver coragem de lê-lo.' },
      { falante: 'jose', texto: 'Ah... acordei. Hoje vai ser um longo dia.' }
    ]);
  });

  // ===== SISTEMA DE FALAS =====
  // Coloca uma lista de falas na fila e mostra a primeira
  function iniciarFalas(falas: Fala[]): void {
    filaDeFalas = [...falas];
    proximaFala();
  }

  // Mostra a próxima fala da fila. Se a fila acabou, fecha o balão
  function proximaFala(): void {
    const fala: Fala | undefined = filaDeFalas.shift();

    if (fala) {
      falante = fala.falante;
      texto = fala.texto;
      dialogoAberto = true;
    } else {
      dialogoAberto = false;
    }
  }

  // Botão X: passa para a próxima fala (ou fecha, se não houver mais)
  function fecharDialogo(): void {
    proximaFala();
  }

  // ===== INTERAÇÃO COM OS OBJETOS DA SALA =====
  function interagir(objeto: string): void {
    // Maçaneta: sai do quarto e vai para o corredor
    if (objeto === 'maçaneta') {
      goto('/jogar/sala-2');
      return;
    }

    // Cada objeto tem sua fala do José
    let fala: string;

    if (objeto === 'despertador') fala = 'Desliguei o despertador. Hora de levantar!';
    else if (objeto === 'retrato') fala = 'Ai ai a foto de Marina sempre me motivando.';
    else if (objeto === 'carta') fala = 'Ué uma carta vamos ver o que ela diz... José aqui é o... você não precisa saber o meu nome só precisa saber que eu vou me vingar pela prisão do meu irmão no caso do parque. Você tem até o por do sol para me encontrar ou sua amada vai pagar por isso. Eu estou no último andar, prenda-me se for capaz ok preciso correr';
    else if (objeto === 'quadro') fala = 'Vários rostos marcados no mapa, é o caso do parque foi dificil mas no fim deu tudo certo';
    else fala = 'Apenas um objeto comum nessa sala.';

    iniciarFalas([{ falante: 'jose', texto: fala }]);
  }
</script>

<!-- ===== TELA DO JOGO ===== -->
<div class="tela">
  <div class="cenario">
    <!-- Imagem de fundo do quarto -->
    <img src="/images/quarto.jpeg" class="fundo" alt="Quarto de José" />

    <!-- Hotspots: botões invisíveis sobre cada objeto do quarto -->
    <button type="button" class="hotspot maçaneta" aria-label="Interagir" on:click={() => interagir('maçaneta')}></button>
    <button type="button" class="hotspot despertador" aria-label="Interagir" on:click={() => interagir('despertador')}></button>
    <button type="button" class="hotspot retrato-botao" aria-label="Interagir" on:click={() => interagir('retrato')}></button>
    <button type="button" class="hotspot carta-botao" aria-label="Interagir" on:click={() => interagir('carta')}></button>
    <button type="button" class="hotspot quadro-botao" aria-label="Interagir" on:click={() => interagir('quadro')}></button>

    <!-- Balão de fala: aparece quando dialogoAberto for true.
         Se quem fala é o Narrador, container-narrador centraliza o balão -->
    {#if dialogoAberto}
      <div class="container-dialogo {falante === 'narrador' ? 'container-narrador' : ''}">
        <!-- A foto só aparece quando o José fala; o Narrador não tem imagem -->
        {#if falante === 'jose'}
          <div class="personagem-wrapper"><img src="/images/Josédp.png" alt="José" class="finn-img" /></div>
        {/if}
        <div class="balao-container">
          <!-- A classe do balão muda conforme o falante (jose ou narrador) -->
          <div class="balao-css {falante}"><p>{texto}</p></div>
          <button class="btn-fechar" on:click={fecharDialogo}>X</button>
        </div>
      </div>
    {/if}
  </div>
</div>