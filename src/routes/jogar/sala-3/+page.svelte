<script lang="ts">
  // ===== IMPORTAÇÕES =====
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  // get: lê o valor atual do inventário uma única vez
  import { get } from 'svelte/store';
  // inventario: a mochila compartilhada (src/lib/stores.ts)
  import { inventario } from '$lib/stores';

  // ===== TIPOS =====
  type Falante = 'jose' | 'narrador';

  interface Fala {
    falante: Falante;
    texto: string;
  }

  // ===== VARIÁVEIS DA PÁGINA =====
  let texto: string = '';
  let falante: Falante = 'narrador';
  let dialogoAberto: boolean = false;
  // filaDeFalas: falas que ainda vão aparecer, uma a cada clique no X
  let filaDeFalas: Fala[] = [];

  // ===== QUANDO A PÁGINA CARREGA =====
  // Ao chegar, o Narrador descreve o andar e depois o José comenta
  onMount((): void => {
    iniciarFalas([
      { falante: 'narrador', texto: 'Duas portas, lado a lado. Uma esconde o que José procura. A outra guarda o que ele precisa para sobreviver.' },
      { falante: 'jose', texto: 'Cheguei no topo. Vejo duas portas... O vilão deve estar em uma delas.' }
    ]);
  });

  // ===== SISTEMA DE FALAS =====
  function iniciarFalas(falas: Fala[]): void {
    filaDeFalas = [...falas];
    proximaFala();
  }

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
    // --- Porta do terraço: só abre com a chave E a pistola ---
    if (objeto === 'porta-terraco') {
      // Lê a mochila agora, para saber o que o jogador já pegou
      const itens = get(inventario);

      // Se tem os dois itens, vai direto para o terraço
      if (itens.chave && itens.pistola) {
        goto('/jogar/terraco');
        return;
      }

      // Se faltar algum item, José diz que está trancada e o Narrador dá uma dica
      // que muda conforme o que o jogador já tem
      let dica: string;

      if (itens.chave && !itens.pistola) {
        dica = 'A chave já pesa no bolso. Mas ir desarmado ao encontro de um sequestrador seria loucura.';
      } else if (itens.pistola && !itens.chave) {
        dica = 'A arma está pronta, mas sem a chave a porta continua surda. Cofres costumam guardar segredos que valem uma porta.';
      } else {
        dica = 'Uma chave e uma arma. O que ele precisa talvez esteja na sala ao lado, onde a poeira esconde mais do que mostra.';
      }

      iniciarFalas([
        { falante: 'jose', texto: 'A porta do terraço está trancada.' },
        { falante: 'narrador', texto: dica }
      ]);
      return;
    }

    // --- Porta de serviço: leva para a sala de serviço ---
    if (objeto === 'porta-servico') {
      goto('/jogar/servico');
      return;
    }

    // --- Qualquer outro objeto: fala padrão ---
    iniciarFalas([{ falante: 'jose', texto: 'Não há nada de interessante aqui.' }]);
  }
</script>

<!-- ===== TELA DO JOGO ===== -->
<div class="tela">
  <div class="cenario">
    <!-- Imagem de fundo da sala -->
    <img src="/images/sala-3.jpeg" class="fundo" alt="Andar superior" />

    <!-- Hotspots: botões invisíveis posicionados em cima das portas -->
    <button type="button" class="hotspot porta-terraco" aria-label="Porta do terraço" on:click={() => interagir('porta-terraco')}></button>
    <button type="button" class="hotspot porta-servico" aria-label="Porta de serviço" on:click={() => interagir('porta-servico')}></button>

    <!-- Balão de fala: aparece quando dialogoAberto for true -->
    {#if dialogoAberto}
      <div class="container-dialogo {falante === 'narrador' ? 'container-narrador' : ''}">
        <!-- A foto só aparece quando o José fala -->
        {#if falante === 'jose'}
          <div class="personagem-wrapper"><img src="/images/Josédp.png" alt="José" class="finn-img" /></div>
        {/if}
        <div class="balao-container">
          <div class="balao-css {falante}"><p>{texto}</p></div>
          <button class="btn-fechar" on:click={fecharDialogo}>X</button>
        </div>
      </div>
    {/if}
  </div>
</div>