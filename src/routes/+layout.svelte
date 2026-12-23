<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import github_dark from '#lib/assets/github_dark.svg';
	import type { LayoutProps } from './$types';
	import '../app.css';
  import Top from '#lib/components/Top.svelte';
	
	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Tom Ponton's Portfolio</title>
</svelte:head>

<main>
	<header class="site-header">
		<div class="brand-group">
			<a href="/" class="brand">Tom Ponton</a>
			<a href="https://github.com/drachens1?tab=repositories" class="brand-github"><img src={github_dark} class="icon" alt="github link"></a>
		</div>
		<nav class="together">
			<a href="/">Home</a>
			<a href="/projects">Projects</a>
			<a href="/about">About</a>
		</nav>

		<div class="spacer" aria-hidden="true"></div>
	</header>
	{@render children()}
</main>

<Top />