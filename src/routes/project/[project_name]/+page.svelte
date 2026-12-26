<script lang="ts">
	import { page } from '$app/state';
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';
	import type { PageProps } from './$types';
	import ProjectLinks from '#lib/components/ProjectLinks.svelte';
	import UsedComp from '#lib/components/UsedComp.svelte';
	import { getCompressedImageUrl } from '#lib/images.ts';

	let { data }: PageProps = $props();
	let project = $derived(projectStore.get_project_from_name(page.params.project_name ?? ''));
	let displayedUsages = $derived(
		project ? projectStore.get_usages_for_project(project) : []
	);
	let current_image_index = $state(0);
	let max_index = $derived((project?.image.length ?? 1) - 1);
	let not_single_image = $derived((project?.image.length ?? 1) !== 1);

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

<svelte:head>
	<title>{data.title}</title>
	<meta
		name="description"
		content={project
			? project.description || `Explore ${project.name}, a project by ${projectStore.person?.name ?? 'the portfolio owner'}.`
			: 'Explore a portfolio project, including its details, images, and technologies.'}
	/>
</svelte:head>

{#if project}
	<div class="project project-detail">
		<h1>{project.name}</h1>
		<ProjectLinks {project} variant="detail" />
		{#if displayedUsages.length > 0}
			<ul class="project-usages" aria-label="Technologies used for {project.name}">
				{#each displayedUsages as usage (usage.name)}
					<UsedComp {usage} />
				{/each}
			</ul>
		{/if}
		<div class="project-detail-media">
			{#if project.image[current_image_index]}
				<img
					src={getCompressedImageUrl(project.image[current_image_index])}
					alt={project.name}
					width="1216"
					height="760"
				/>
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
							<img
								src={getCompressedImageUrl(image)}
								class="gallery-img"
								alt={project.name}
								width="1216"
								height="760"
								loading="lazy"
								decoding="async"
							/>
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

<style>
	.project-usages {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
		margin: 1rem 0;
		padding: 0;
		list-style: none;
	}
</style>