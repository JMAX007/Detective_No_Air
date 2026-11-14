<script lang="ts">
	import { goto } from '$app/navigation';
</script>

<div class="menu-container">
	<h1>Rastros da Madrugada</h1>

	<div class="menu">
		<button class="botao-arma" on:click={() => goto('/intro')}>
			<img src="/images/pistola.png" alt="Jogar" />
			<span>Jogar</span>
		</button>

		<button class="botao-arma" on:click={() => goto('/sobre')}>
			<img src="/images/pistola.png" alt="Sobre" />
			<span>Sobre</span>
		</button>
	</div>
</div>
