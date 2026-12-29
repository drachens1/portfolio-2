<script lang="ts">
	import { page } from '$app/state';
	import faviconSvg from '#lib/assets/favicons/favicon.svg';
	import favicon96 from '#lib/assets/favicons/favicon-96x96.png';
	import appleTouchIcon from '#lib/assets/favicons/apple-touch-icon.png';
	import faviconIco from '#lib/assets/favicons/favicon.ico';
	import github_dark from '#lib/assets/github_dark.svg';
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';
	import type { LayoutProps } from './$types';
	import VisitTracker from '#lib/components/VisitTracker.svelte';
	import '../app.css';
	import Top from '#lib/components/Top.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	
	let { children }: LayoutProps = $props();

</script>

<svelte:head>
	<link rel="icon" type="image/svg+xml" href={faviconSvg} />
	<link rel="icon" type="image/png" sizes="96x96" href={favicon96} />
	<link rel="shortcut icon" href={faviconIco} />
	<link rel="apple-touch-icon" sizes="180x180" href={appleTouchIcon} />
	<link rel="canonical" href={`https://tomponton.co.uk${page.url.pathname}`} />
</svelte:head>

<a class="skip-link" href="#main-content">Skip to main content</a>
<header class="site-header">
	<div class="brand-group">
		<a href="/" class="brand">{projectStore.person?.name ?? 'Tom Ponton'}</a>
		{#if projectStore.person?.links.github}
			<a
				href={projectStore.person.links.github}
				class="brand-github"
				aria-label={`${projectStore.person.name} on GitHub`}
			>
				<img src={github_dark} class="icon github-icon" alt="Github icon" />
			</a>
		{/if}
	</div>
	<nav class="together" aria-label="Primary navigation">
		<a href="/">Home</a>
		<a href="/projects">Projects</a>
		<a href="/about">About</a>
	</nav>

	<div class="header-actions">
		<ThemeToggle />
	</div>
</header>

<main id="main-content">
	{@render children()}
</main>

<VisitTracker />
<Top />

<footer>
	<p>© Tom Ponton</p>
</footer>
