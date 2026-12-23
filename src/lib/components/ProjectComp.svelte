<script lang="ts">
	import type { Project } from '#lib/types/project.ts';
	import github_dark from '#lib/assets/github_dark.svg';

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
	{#if project.github?.length || project.site}
		<div class="project-links" aria-label="Project links">
			{#if project.site}
				<a
					href={project.site}
					class="project-site-link"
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
					class="project-github-link"
					aria-label={link.title ? `${link.title} GitHub repository` : `GitHub repository for ${project.name}`}
					title={link.title ?? 'GitHub repository'}
				>
					<img src={github_dark} class="icon" alt="" />
					{#if link.title}<span>{link.title}</span>{/if}
				</a>
			{/each}
		</div>
	{/if}
</div>
