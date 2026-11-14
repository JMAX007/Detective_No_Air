<script lang="ts">
  // ===== IMPORTAÇÕES =====
  // onMount: roda uma função assim que a página aparece na tela
  import { onMount } from 'svelte';
  // goto: troca de página (de uma sala para outra)
  import { goto } from '$app/navigation';

  // ===== TIPOS =====
  // Falante: quem pode falar nesta sala (o Narrador ou o José)
  type Falante = 'jose' | 'narrador';

  // ===== VARIÁVEIS DA PÁGINA =====
  // texto: a frase que aparece dentro do balão
  let texto: string = '';
  // falante: define a cor do balão e se a foto do José aparece
  let falante: Falante = 'narrador';
  // dialogoAberto: true mostra o balão, false esconde
  let dialogoAberto: boolean = false;
  // narradorJaFalou: evita repetir a fala do Narrador depois que ele já falou
  let narradorJaFalou: boolean = false;

  // ===== QUANDO A PÁGINA CARREGA =====
  // Assim que o corredor aparece, o Narrador começa a falar
  onMount((): void => {
    iniciarCorredor();
  });

  // Primeira fala: o Narrador dá uma dica sutil sobre o que vem pela frente
  function iniciarCorredor(): void {
    falante = 'narrador';
    texto = 'O silêncio é ensurdecedor... Em algum lugar acima, o destino de José o aguarda. Mas nem toda porta se abre sem uma chave.';
    dialogoAberto = true;
  }

  // Botão X: se foi o Narrador que falou, José responde em seguida.
  // Se já foi o José, o balão fecha de vez.
  function fecharDialogo(): void {
    if (falante === 'narrador' && !narradorJaFalou) {
      narradorJaFalou = true;
      falante = 'jose';
      texto = 'O corredor está escuro. Não há ninguém, mas ouço barulhos vindo das escadas.';
      return;
    }
    dialogoAberto = false;
  }

  // ===== INTERAÇÃO COM OS OBJETOS DA SALA =====
  function interagir(objeto: string): void {
    // Porta de trás: volta para o quarto
    if (objeto === 'porta-voltar') {
      goto('/jogar');
      return;
    }

    // Escada: sobe para a sala-3
    if (objeto === 'escada') {
      goto('/jogar/sala-3');
      return;
    }

    // Qualquer outro objeto: fala padrão do José
    falante = 'jose';
    texto = 'Não há nada de interessante aqui.';
    dialogoAberto = true;
  }
</script>

<!-- ===== TELA DO JOGO ===== -->
<div class="tela">
  <div class="cenario">
    <!-- Imagem de fundo do corredor -->
    <img src="/images/corredor.jpeg" class="fundo" alt="Corredor" />

    <!-- Hotspots: botões invisíveis sobre a porta e a escada -->
    <button type="button" class="hotspot porta-voltar" aria-label="Voltar" on:click={() => interagir('porta-voltar')}></button>
    <button type="button" class="hotspot escada" aria-label="Subir" on:click={() => interagir('escada')}></button>

    <!-- Balão de fala: aparece quando dialogoAberto for true.
         Se quem fala é o Narrador, a classe container-narrador centraliza o balão -->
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