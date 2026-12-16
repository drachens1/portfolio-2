<script lang="ts">
	import { page } from '$app/state';
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';

	let project = $derived(projectStore.get_project_from_name(page.params.project_name ?? ''));
</script>

{#if project}
	<div class="project">
		<h1>{project.name}</h1>
		<img src="/images/{project.image}" alt={project.name}>
	</div>
{:else}
	<div class="not-found">
		<h1>Project not found</h1>
	</div>
{/if}