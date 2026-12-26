<script lang="ts">
	import { onMount } from "svelte";
	import { cubicOut } from "svelte/easing";
	import { flip } from "svelte/animate";
	import { fade } from "svelte/transition";
	import UsedComp from "#lib/components/UsedComp.svelte";
	import ProjectComp from "#lib/components/ProjectComp.svelte";
	import { projectStore } from "#lib/stores/projectStore.svelte.ts";

	let projects = $derived(projectStore.projects);
	let selectedUsage = $derived(
		projectStore.usages.find((usage) => usage.id.toLowerCase() === projectStore.selected_usage_id?.toLowerCase())
	);
	let visibleProjects = $derived(
		projectStore.selected_usage_id
			? projects.projects.filter((project) =>
					(project.used ?? []).some((id) => id.toLowerCase() === projectStore.selected_usage_id?.toLowerCase())
				)
			: projects.projects
	);
	let prefersReducedMotion = $state(false);
	let projectsGrid: HTMLDivElement;

	onMount(() => {
		const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
		prefersReducedMotion = motionPreference.matches;
		const updateMotionPreference = (event: MediaQueryListEvent) => {
			prefersReducedMotion = event.matches;
		};
		motionPreference.addEventListener("change", updateMotionPreference);

		const cards = Array.from(projectsGrid.children) as HTMLElement[];
		const rowTops: number[] = [];

		for (const card of cards) {
			const top = card.getBoundingClientRect().top;
			let row = rowTops.findIndex((rowTop) => Math.abs(rowTop - top) < 1);

			if (row === -1) {
				row = rowTops.length;
				rowTops.push(top);
			}

			card.style.setProperty("--row-delay", `${row * 140}ms`);
		}

		projectsGrid.classList.add("is-ready");
		return () => motionPreference.removeEventListener("change", updateMotionPreference);
	});
</script>

<svelte:head>
	<title>Projects | Tom Ponton</title>
	<meta name="description" content="Browse selected software projects, explore their details, and see the tools and technologies used." />
</svelte:head>

<section class="used-page">
	<ul class="usages-grid" aria-label="Tools and technologies I've used">
		{#each projectStore.usages as usage (usage.name)}
			<UsedComp {usage} />
		{/each}
	</ul>
</section>

{#if selectedUsage}
	<p class="project-filter-status" aria-live="polite">
		<button type="button" onclick={() => (projectStore.selected_usage_id = null)}>Show all projects</button>
	</p>
{/if}

<div class="projects" bind:this={projectsGrid}>
	{#each visibleProjects as project (project.url_name)}
		<div
			class="project-grid-item"
			animate:flip={{ duration: prefersReducedMotion ? 0 : 650, easing: cubicOut }}
			in:fade={{ duration: prefersReducedMotion ? 0 : 180 }}
		>
			<ProjectComp {project} />
		</div>
	{/each}
	{#if visibleProjects.length === 0}
		<p>No projects use this technology yet.</p>
	{/if}
</div>

<style>
	.used-page {
		width: min(64rem, calc(100% - 2rem));
		margin: clamp(2rem, 6vw, 5rem) auto 0;
	}

	.usages-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 5rem), 1fr));
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>