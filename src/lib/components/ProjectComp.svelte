<script lang="ts">
	import type { Project } from '#lib/types/project.ts';
	import ProjectLinks from '#lib/components/ProjectLinks.svelte';
	import { getCompressedImageUrl } from '#lib/images.ts';
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';

	interface Props {
		project: Project;
		prioritizeImage?: boolean;
	}

	let { project, prioritizeImage = false }: Props = $props();
	let highlightedUsageId = $derived(projectStore.selected_usage_id ?? projectStore.hovered_usage_id);
	let isUsageHighlighted = $derived(
		(project.used ?? []).some((id) => id.toLowerCase() === highlightedUsageId?.toLowerCase())
	);
</script>

<div class={{ project: true, 'is-usage-highlighted': isUsageHighlighted }}>
	<a class="project-main-link" href={`/project/${encodeURIComponent(project.url_name)}`}>
		{#if project.image[0]}
			<div class="project-image-frame">
				<img
					src={getCompressedImageUrl(
						typeof project.image[0] === 'string' ? project.image[0] : project.image[0].src
					)}
					alt={project.name}
					width="1216"
					height="760"
					loading={prioritizeImage ? 'eager' : 'lazy'}
					fetchpriority={prioritizeImage ? 'high' : 'auto'}
					decoding="async"
				/>
			</div>
		{:else}
			<div class="project-image-placeholder" aria-hidden="true"></div>
		{/if}
		<h3>{project.name}</h3>
	</a>
	<ProjectLinks {project} />
</div>
