<script lang="ts">
	import { page } from '$app/state';
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';
	import ProjectLinks from '#lib/components/ProjectLinks.svelte';

	let project = $derived(projectStore.get_project_from_name(page.params.project_name ?? ''));
	let current_image_index = $derived(0);
	let max_index = $derived(project!.image.length - 1);
	let not_single_image = $derived(project!.image.length!=1);

	function left() {
		if (current_image_index==0) {
			current_image_index = max_index!;
		} else {
			current_image_index-=1;
		}
	}

	function right() {
		if (current_image_index==max_index) {
			current_image_index = 0;
		} else {
			current_image_index+=1;
		}
	}

	function set_current_gallery_image(index: number) {
		current_image_index = index;
	}
</script>

{#if project}
	<div class="project project-detail">
		<h1>{project.name}</h1>
		<ProjectLinks {project} variant="detail" />
		<div class="project-detail-media">
			{#if project.image[current_image_index]}
				<img src="/images/{project.image[current_image_index]}" alt={project.name} />
			{:else}
				<div class="project-image-placeholder" aria-hidden="true"></div>
			{/if}

			{#if not_single_image}
				<button type="button" onclick={left} class="gallery-navigate gallery-prev" aria-label="Previous image">
					&lt;
				</button>
				<button type="button" onclick={right} class="gallery-navigate gallery-next" aria-label="Next image">
					&gt;
				</button>
			{/if}
		</div>

		{#if not_single_image}
			<div class="gallery">
				{#each project.image as image, index}
					<button type="button" class="gallery-img-btn" onclick={() => set_current_gallery_image(index)}>
						<img src="/images/{image}" class="gallery-img" alt={project.name} />
					</button>
				{/each}
			</div>
		{/if}
		<p class="project-description">{project.description}</p>
	</div>
{:else}
	<div class="not-found">
		<h1>Project not found</h1>
	</div>
{/if}