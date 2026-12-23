<script lang="ts">
	import { page } from '$app/state';
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';
	import github_dark from '#lib/assets/github_dark.svg';

	let project = $derived(projectStore.get_project_from_name(page.params.project_name ?? ''));
	let current_image_index = $derived(0);
	let max_index = $derived(project!.image.length - 1);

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
		{#if project.github?.length || project.site}
			<div class="project-detail-links" aria-label="Project links">
				{#if project.site}
					<a
						href={project.site}
						class="project-detail-site-link"
						aria-label={`Visit ${project.name} live site`}
						title="Visit live site"
						target="_blank"
						rel="noopener noreferrer"
					>
						<span class="live-indicator" aria-hidden="true"></span>
						<span>Live</span>
					</a>
				{/if}
				{#each project.github ?? [] as link}
					<a
						href={link.url}
						class="project-detail-github-link"
						aria-label={link.title ? `${link.title} GitHub repository` : `GitHub repository for ${project.name}`}
						title={link.title ?? 'GitHub repository'}
					>
						<img src={github_dark} class="icon" alt="" />
						{#if link.title}<span>{link.title}</span>{/if}
					</a>
				{/each}
			</div>
		{/if}
		<button onclick={left}>Left {current_image_index}</button>
		<div class="project-detail-media">
			{#if project.image[current_image_index]}
				<img src="/images/{project.image[current_image_index]}" alt={project.name} />
			{:else}
				<div class="project-image-placeholder" aria-hidden="true"></div>
			{/if}
		</div>
		<button onclick={right}>Right</button>
		<div class="gallery">
			{#each project.image as image, index}
				<button onclick={() => set_current_gallery_image(index)}>
					<img src="/images/{image}" class="gallery-img" alt={project.name} />
				</button>
			{/each}
		</div>
	</div>
{:else}
	<div class="not-found">
		<h1>Project not found</h1>
	</div>
{/if}