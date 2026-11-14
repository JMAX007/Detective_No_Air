<script lang="ts">
	import { goto } from '$app/navigation';
</script>

<div class="sobre-container">

	<p class="empresa">JJGL Studios apresenta</p>
	<img src="/images/jjgl-logo.png" alt="JJGL Studios" class="logo" />
	

	<h1>Rastros da Madrugada</h1>

	<p class="sinopse">
		Em uma Olinda envolta em névoa e mistério, o detetive José acorda em seu apartamento e encontra
		uma carta anônima.<br /><br />
		Um vilão misterioso sequestrou sua amada, Marina, e o desafia. Para salvá-la, José terá que enfrentar
		puzzles e armadilhas pelos andares do prédio do seu apartamento, subindo cada vez mais alto até chegar
		ao confronto final.<br /><br />
		Será que ele conseguirá derrotar o inimigo antes que o tempo acabe? Ou o fim da sua própria história
		estará selado para sempre?
	</p>

	<div class="criadores">
		<h2>Creators</h2>
		<p>João Gabriel dos Santos Silva</p>
		<p>João Matheus Ferreira das Neves</p>
	</div>

	<button class="botao-voltar" on:click={() => goto('/')}> Voltar ao menu </button>
</div>
