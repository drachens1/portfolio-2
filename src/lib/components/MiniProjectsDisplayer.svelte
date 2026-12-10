<script lang="ts">
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';

	const COLS = 14;

	let projects = $derived(projectStore.projects?.projects ?? []);
	let rows = $derived(Math.max(1, Math.ceil(projects.length / COLS)));
	let hoveredIndex = $state<number | null>(null);

	function getVideoSrc(rawPath: string | undefined): string | null {
		if (!rawPath) return null;

		const cleaned = rawPath
			.replace(/^file:\/\/\/?/i, '')
			.split(/[/\\]/)
			.pop()
			?.trim();

		if (!cleaned) return null;
		return `/videos/${cleaned}`;
	}
</script>

<div class="mini-container">
	<video
		class="mosaic-bg"
		src="/videos/mosaic-grid.mp4"
		muted
		loop
		playsinline
		autoplay
		preload="metadata"
	></video>

	<div
		class="hover-grid"
		style={`grid-template-columns: repeat(${COLS}, minmax(0, 1fr)); grid-template-rows: repeat(${rows}, minmax(0, 1fr));`}
		onpointerleave={() => (hoveredIndex = null)}
	>
		{#each projects as project, i (project.name ?? i)}
			{@const videoSrc = getVideoSrc(project.videos?.[0])}
			<div
				class="mini-project"
				class:is-hovered={hoveredIndex === i && !!videoSrc}
				onpointerenter={() => {
					hoveredIndex = videoSrc ? i : null;
				}}
			>
				{#if hoveredIndex === i && videoSrc}
					<div class="popout-card">
						<video
							src={videoSrc}
							muted
							loop
							playsinline
							autoplay
							preload="metadata"
						></video>
						{#if project.name}
							<span class="popout-title">{project.name}</span>
						{/if}
					</div>
				{/if}
			</div>
		{/each}
	</div>
</div>