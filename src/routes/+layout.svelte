<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import '../app.css';
  import Top from '#lib/components/Top.svelte';
	
	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<main>
	<header class="site-header">
		<a href="/" class="brand">Tom Ponton</a>
		<nav class="together">
			<a href="/">Home</a>
			<a href="/">About</a>
		</nav>

		<div class="spacer" aria-hidden="true"></div>
	</header>
	{@render children()}
	<footer class="site-footer">
		
	</footer>
</main>

<Top />