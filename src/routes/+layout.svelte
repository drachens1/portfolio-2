<script lang="ts">
	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import github_dark from '#lib/assets/github_dark.svg';
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';
	import type { LayoutProps } from './$types';
	import VisitTracker from '#lib/components/VisitTracker.svelte';
	import '../app.css';
  import Top from '#lib/components/Top.svelte';
	
	let { children }: LayoutProps = $props();

</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="canonical" href={`https://tomponton.co.uk${page.url.pathname}`} />
</svelte:head>

<a class="skip-link" href="#main-content">Skip to main content</a>
<header class="site-header">
	<div class="brand-group">
		<a href="/" class="brand">{projectStore.person?.name ?? 'Tom Ponton'}</a>
		{#if projectStore.person?.related_info.github}
			<a
				href={projectStore.person.related_info.github}
				class="brand-github"
				aria-label={`${projectStore.person.name} on GitHub`}
			>
				<img src={github_dark} class="icon" alt="" />
			</a>
		{/if}
	</div>
	<nav class="together" aria-label="Primary navigation">
		<a href="/">Home</a>
		<a href="/projects">Projects</a>
		<a href="/about">About</a>
	</nav>

	<div class="spacer" aria-hidden="true"></div>
</header>

<main id="main-content">
	{@render children()}
</main>

<VisitTracker />
<Top />