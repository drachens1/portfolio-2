<script lang="ts">
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';
</script>

<svelte:head>
	<title>About | Tom Ponton</title>
	<meta
		name="description"
		content={projectStore.person
			? `Learn more about ${projectStore.person.name}, their work as a ${projectStore.person.role}, and their background. ${projectStore.person.description}`
			: 'Learn about the portfolio owner, their work, and background.'}
	/>
</svelte:head>

<div class="about">
	<h1>{projectStore.person.name}</h1>
	<p>{projectStore.person.role}</p>
	<p>{projectStore.person.description}</p>
</div>

