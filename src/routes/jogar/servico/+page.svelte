<script lang="ts">
  // ===== IMPORTAÇÕES =====
  // onMount: roda uma função assim que a página aparece na tela
  import { onMount } from 'svelte';
  // goto: troca de página (de uma sala para outra)
  import { goto } from '$app/navigation';
  // get: lê o valor atual do inventário uma única vez
  import { get } from 'svelte/store';
  // inventario: a mochila compartilhada (src/lib/stores.ts)
  import { inventario } from '$lib/stores';

  // ===== TIPOS =====
  // Falante: quem pode falar nesta sala
  type Falante = 'jose' | 'narrador';

  // Fala: o formato de cada linha de diálogo (quem fala + o que diz)
  interface Fala {
    falante: Falante;
    texto: string;
  }

  // ===== VARIÁVEIS DO DIÁLOGO =====
  // texto: a frase mostrada no balão
  let texto: string = '';
  // falante: define a cor do balão e se a foto do José aparece
  let falante: Falante = 'narrador';
  // dialogoAberto: true mostra o balão, false esconde
  let dialogoAberto: boolean = false;
  // filaDeFalas: falas que ainda vão aparecer, uma a cada clique no X
  let filaDeFalas: Fala[] = [];

  // ===== VARIÁVEIS DO COFRE =====
  // telaCofreAberta: true mostra o teclado do cofre
  let telaCofreAberta: boolean = false;
  // senhaDigitada: os números que o jogador já digitou
  let senhaDigitada: string = '';
  // mensagemCofre: a dica mostrada dentro do cofre
  let mensagemCofre: string = '';

  // ===== ESTADO DA SALA =====
  // Os valores iniciais vêm do inventário: se o jogador já pegou os itens e
  // voltou para a sala, o cofre continua aberto e o armário continua vazio
  let cofreAberto: boolean = get(inventario).chave;
  let pistolaPega: boolean = get(inventario).pistola;

  // ===== QUANDO A PÁGINA CARREGA =====
  // Ao entrar, o Narrador descreve a sala e depois o José comenta
  onMount((): void => {
    iniciarFalas([
      { falante: 'narrador', texto: 'Poeira, ferrugem e segredos. Um cofre trancado e um armário que parece guardar mais do que mostra.' },
      { falante: 'jose', texto: 'Uma sala de serviço, esta mais bagunçada que loterica em dia de pagamento.' }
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

  // Dica do Narrador depois de pegar um item.
  // O texto muda conforme o que o jogador já tem na mochila
  function falaDoNarradorAposColeta(): Fala {
    const itens = get(inventario);

    if (itens.chave && itens.pistola) {
      return { falante: 'narrador', texto: 'Uma chave e uma arma. A porta do terraço já não tem como impedir José.' };
    }
    if (itens.chave) {
      return { falante: 'narrador', texto: 'A chave pesa no bolso. Mas abrir uma porta sem estar armado é abrir a própria sepultura.' };
    }
    return { falante: 'narrador', texto: 'A arma está pronta, mas ainda falta a chave que abre o caminho. Os cofres sempre guardam alguma coisa.' };
  }

  // ===== COFRE =====
  // Abre a tela do teclado do cofre
  function abrirCofreGame(): void {
    telaCofreAberta = true;
    dialogoAberto = false;
    filaDeFalas = [];
    senhaDigitada = '';
    mensagemCofre = 'A campeã amarelinha é a chave... Quantas vezes ela brilhou no mundo?';
  }

  // Adiciona um número à senha (máximo de 4 dígitos)
  function teclaDigitada(numero: string): void {
    if (senhaDigitada.length < 4) senhaDigitada += numero;
  }

  // Apaga o último número digitado
  function apagarSenha(): void {
    senhaDigitada = senhaDigitada.slice(0, -1);
  }

  // Confere a senha. Se estiver certa, abre o cofre e guarda a chave na mochila
  function confirmarSenha(): void {
    if (senhaDigitada === '5' || senhaDigitada === '05' || senhaDigitada === '005') {
      cofreAberto = true;
      telaCofreAberta = false;
      // Guarda a chave no inventário global
      inventario.update((itens) => ({ ...itens, chave: true }));

      iniciarFalas([
        { falante: 'jose', texto: 'O cofre se abriu! Você pegou a chave do terraço.' },
        falaDoNarradorAposColeta()
      ]);
    } else {
      mensagemCofre = 'Senha incorreta!';
      senhaDigitada = '';
    }
  }

  // Botão Sair: fecha o teclado do cofre
  function fecharCofreGame(): void {
    telaCofreAberta = false;
    iniciarFalas([{ falante: 'jose', texto: 'Desisti do cofre... por enquanto.' }]);
  }

  // ===== INTERAÇÃO COM OS OBJETOS DA SALA =====
  function interagir(objeto: string): void {
    // Seta de voltar: vai para a sala-3
    if (objeto === 'voltar-sala4') {
      goto('/jogar/sala-3');
      return;
    }

    // --- Cofre ---
    if (objeto === 'cofre') {
      if (cofreAberto) {
        // Cofre já esvaziado: José comenta e o Narrador fecha a cena
        iniciarFalas([
          { falante: 'narrador', texto: 'Vazio. O que ele guardava agora pesa no bolso de José.' }
        ]);
      } else {
        abrirCofreGame();
      }
      return;
    }

    // --- Armário ---
    if (objeto === 'armario-pistola') {
      if (!pistolaPega) {
        // Primeira vez: pega a pistola, troca o fundo e guarda na mochila
        pistolaPega = true;
        inventario.update((itens) => ({ ...itens, pistola: true }));

        iniciarFalas([
          { falante: 'narrador', texto: 'Você revistou o armário e encontrou uma pistola com uma só bala.' },
          falaDoNarradorAposColeta()
        ]);
      } else {
        // Armário já esvaziado: José comenta e o Narrador fecha a cena
        iniciarFalas([
          { falante: 'narrador', texto: 'Nada além de poeira e o rastro de uma arma que já não está ali.' }
        ]);
      }
      return;
    }

    // --- Qualquer outro objeto: fala padrão ---
    iniciarFalas([{ falante: 'jose', texto: 'Não há nada de interessante aqui.' }]);
  }
</script>

<!-- ===== TELA DO JOGO ===== -->
<div class="tela">
  <div class="cenario">
    <!-- Fundo da sala: troca para a versão com o armário vazio quando a pistola é pega -->
    {#if pistolaPega}
      <img src="/images/servico-vazio.png" class="fundo" alt="Sala de serviço com o armário aberto e vazio" />
    {:else}
      <img src="/images/servico.jpeg" class="fundo" alt="Sala de serviço" />
    {/if}

    <!-- Hotspots: botões invisíveis sobre a seta de voltar, o cofre e o armário -->
    <button type="button" class="hotspot voltar-sala4" aria-label="Voltar" on:click={() => interagir('voltar-sala4')}></button>
    <button type="button" class="hotspot cofre" aria-label="Cofre" on:click={() => interagir('cofre')}></button>
    <button type="button" class="hotspot armario-pistola" aria-label="Armário" on:click={() => interagir('armario-pistola')}></button>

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

    <!-- Tela do cofre: aparece quando telaCofreAberta for true -->
    {#if telaCofreAberta}
      <div class="tela-cofre">
        <div class="cofre-ui">
          <h3>Cofre Antigo</h3>
          <p>{mensagemCofre}</p>
          <!-- Mostra a senha digitada, ou um traço se estiver vazia -->
          <div class="display-senha">{senhaDigitada || '_'}</div>
          <!-- Teclado numérico: cada botão chama teclaDigitada com o seu número -->
          <div class="teclado-grid">
            <button class="tecla" on:click={() => teclaDigitada('1')}>1</button><button class="tecla" on:click={() => teclaDigitada('2')}>2</button><button class="tecla" on:click={() => teclaDigitada('3')}>3</button>
            <button class="tecla" on:click={() => teclaDigitada('4')}>4</button><button class="tecla" on:click={() => teclaDigitada('5')}>5</button><button class="tecla" on:click={() => teclaDigitada('6')}>6</button>
            <button class="tecla" on:click={() => teclaDigitada('7')}>7</button><button class="tecla" on:click={() => teclaDigitada('8')}>8</button><button class="tecla" on:click={() => teclaDigitada('9')}>9</button>
            <button class="tecla" on:click={() => teclaDigitada('0')}>0</button><button class="tecla tecla-backspace" on:click={apagarSenha}>&#9003;</button>
          </div>
          <!-- Botões de ação do cofre: Sair e Confirmar -->
          <div class="acoes-cofre">
            <button class="btn-cofre btn-cofre-fechar" on:click={fecharCofreGame}>Sair</button>
            <button class="btn-cofre btn-cofre-confirmar" on:click={confirmarSenha}>Confirmar</button>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>