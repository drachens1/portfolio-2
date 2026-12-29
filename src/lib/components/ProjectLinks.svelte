<script lang="ts">
	import type { Project } from '#lib/types/project.ts';
	import github_dark from '#lib/assets/github_dark.svg';

	interface Props {
		project: Project;
		variant?: 'card' | 'detail';
	}

	let { project, variant = 'card' }: Props = $props();
</script>

{#if project.github?.length || project.site}
	<div class={variant === 'detail' ? 'project-detail-links' : 'project-links'} aria-label="Project links">
		{#if project.site}
			<a
				href={project.site}
				class={variant === 'detail' ? 'project-detail-site-link' : 'project-site-link'}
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
				class={variant === 'detail' ? 'project-detail-github-link' : 'project-github-link'}
				aria-label={link.title ? `${link.title} GitHub repository` : `GitHub repository for ${project.name}`}
				title={link.title ?? project.name}
			>
				<img src={github_dark} class="icon github-icon" alt="Github link" />
				{#if link.title}<span>{link.title}</span>{/if}
			</a>
		{/each}
	</div>
{/if}