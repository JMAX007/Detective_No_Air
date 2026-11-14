<script lang="ts">
	// IMPORTAÇÕES: Trazendo ferramentas do Svelte e do SvelteKit
	import { onMount } from 'svelte'; // Roda um código automaticamente assim que a tela abre
	import { goto } from '$app/navigation'; // Permite trocar de tela (mudar de rota)

	// A HISTÓRIA: Todo o texto que será digitado na tela, guardado em uma variável
	const textoCompleto: string = `Hoje você vai conhecer a história de José,

José cresceu nas ruas de Olinda. Sem pai, com uma mãe batalhadora, ele aprendeu cedo que a verdade era a única moeda que valia a pena. De menino de rua a detetive particular, ele construiu uma reputação na cidade por desvendar o que ninguém ousava tocar.

No último ano, ele conheceu Marina. Ela trouxe luz aos becos escuros que ele costumava percorrer. Mas o destino prega peças. Na noite passada, uma carta anônima apareceu debaixo de sua porta:

"José. Você tem até o pôr do sol para me encontrar, ou Marina vai pagar por isso. Eu estou no último andar. Prenda-me se for capaz."

Agora, José acorda no seu apartamento. A carta está na mesa. O relógio está correndo. Cada sala, cada puzzle, cada armadilha o levará até o andar mais alto. O que ele vai encontrar lá? A solução para o mistério... ou o fim de sua própria história?`;

	// VARIÁVEIS DE ESTADO: Controlam a animação da tela
	let textoExibido: string = ''; // Começa vazio, é o texto que o jogador vê aos poucos
	let indice: number = 0; // O "ponteiro" que sabe qual letra do textoCompleto deve ser mostrada agora
	let finalizado: boolean = false; // Avisa se o texto já terminou de ser digitado (começa como falso)

	// EFEITO DE MÁQUINA DE ESCREVER
	onMount(() => {
		// Cria um cronômetro que roda a cada 10 milissegundos
		const intervalo = setInterval(() => {
			// Se ainda houver letras para mostrar...
			if (indice < textoCompleto.length) {
				textoExibido += textoCompleto.charAt(indice); // Adiciona a próxima letra ao texto visível
				indice++; // Avança o ponteiro para a próxima letra
			} else {
				// Se o texto acabou, para o cronômetro e avisa que finalizou
				clearInterval(intervalo);
				finalizado = true;
			}
		}, 10);

		// Função de limpeza: se o jogador sair da tela antes de terminar, o cronômetro é destruído (evita bugs)
		return () => clearInterval(intervalo);
	});

	// FUNÇÃO DE NAVEGAÇÃO: Muda a tela para o quarto do José 
	function irParaOJogo(): void {
		goto('/jogar');
	}
</script>

<!-- ESTRUTURA VISUAL DA TELA -->
<div class="tela-intro">
	<div class="livro-container">
		
		<!-- A imagem do livro de fundo -->
		<img src="/images/livro-aberto.png" alt="Livro" class="imagem-livro" />

		<!-- BOTÃO DE PULAR: Fica visível desde o início. Se clicado, ignora o texto e vai para o jogo -->
		<button class="btn-pular" on:click={irParaOJogo}>
			Pular Introdução &raquo;
		</button>

		<!-- ÁREA ONDE O TEXTO É EXIBIDO -->
		<p class="texto-historia">
			{textoExibido} <!-- Mostra a variável que está sendo preenchida letra por letra -->
			
			<!-- Se o texto AINDA NÃO terminou (!finalizado), mostra o cursor piscando -->
			{#if !finalizado}
				<span class="cursor"></span>
			{/if}
		</p>

		<!-- BOTÃO PROSSEGUIR: Só aparece depois que o texto termina de ser digitado.
		     O trecho "{finalizado ? 'aparecer' : ''}" aplica a classe CSS 'aparecer' apenas quando finalizado = true -->
		<button class="btn-prosseguir {finalizado ? 'aparecer' : ''}" on:click={irParaOJogo}>
			Prosseguir
		</button>
		
	</div>
</div>