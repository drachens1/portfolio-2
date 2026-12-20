<script lang="ts">
	import { page } from '$app/state';
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';
	import github_dark from '#lib/assets/github_dark.svg';

	let project = $derived(projectStore.get_project_from_name(page.params.project_name ?? ''));
</script>

{#if project}
	<div class="project project-detail">
		<h1>{project.name}</h1>
		{#if project.github?.length}
			<div class="project-detail-links" aria-label="GitHub repositories">
				{#each project.github as link}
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
		<div class="project-detail-media">
			{#if project.image}
				<img src="/images/{project.image}" alt={project.name} />
			{:else}
				<div class="project-image-placeholder" aria-hidden="true"></div>
			{/if}
		</div>
	</div>
{:else}
	<div class="not-found">
		<h1>Project not found</h1>
	</div>
{/if}