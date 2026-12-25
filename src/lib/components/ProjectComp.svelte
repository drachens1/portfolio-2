<script lang="ts">
	import type { Project } from '#lib/types/project.ts';
	import ProjectLinks from '#lib/components/ProjectLinks.svelte';

	interface Props {
		project: Project;
	}

	let { project }: Props = $props();
</script>

<div class="project">
	<a class="project-main-link" href={`/project/${encodeURIComponent(project.url_name)}`}>
		{#if project.image[0]}
			<img src="/images/{project.image[0]}" alt={project.name} />
		{:else}
			<div class="project-image-placeholder" aria-hidden="true"></div>
		{/if}
		<h3>{project.name}</h3>
	</a>
	<ProjectLinks {project} />
</div>
