<script lang="ts">
	import { scale } from 'svelte/transition';
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';
	import type { Project } from '#lib/types/project.ts';

	let projects = $derived(projectStore.projects);

	const COLS = $derived(projects.columns);

	const rows = $derived(projects.rows);
	const cellCount = $derived(rows * COLS);

	let hoveredCell = $state<number | null>(null);

	function cleanVideoName(rawPath: string): string | null {
		if (!rawPath) return null;

		const cleaned = rawPath
			.replace(/^file:\/\/\/?/i, '')
			.split(/[/\\]/)
			.pop()
			?.trim();

		if (!cleaned || cleaned === 'mosaic-grid.mp4') return null;
		return cleaned;
	}

	function getProjectVideos(project: Project): string[] {
		if (project.videos.length === 0) return [];

		const seen = new Set<string>();
		const srcs: string[] = [];

		for (const raw of project.videos) {
			const name = cleanVideoName(raw);
			if (name && !seen.has(name)) {
				seen.add(name);
				srcs.push(`/videos/${name}`);
			}
		}

		return srcs;
	}

	function handleCellEnter(cellIndex: number, videos: string[]) {
		if (videos.length === 0) {
			hoveredCell = null;
			return;
		}
		hoveredCell = cellIndex;
	}

	function handleCellLeave() {
		hoveredCell = null;
	}

	let cells = $derived.by(() => {
		const projectsWithVideos = projects.projects
			.map((project) => ({ project, videos: getProjectVideos(project) }))
			.filter(({ videos }) => videos.length > 0);
		if (projectsWithVideos.length === 0) return [];

		return Array.from({ length: cellCount }, (_, idx) => {
			const { project, videos } = projectsWithVideos[idx % projectsWithVideos.length];
			const baseClipIdx = Math.floor(idx / projectsWithVideos.length) % videos.length;
			return {
				cellIndex: idx,
				project,
				videos,
				baseClipIdx
			};
		});
	});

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
		onpointerleave={handleCellLeave}
	>
		{#each cells as cell (cell.cellIndex)}
			{@const isHovered = hoveredCell === cell.cellIndex}
			{@const activeVideoSrc = cell.videos[cell.baseClipIdx]}

			<div
				class="mini-project"
				class:is-hovered={isHovered}
				class:is-first-column={cell.cellIndex % COLS === 0}
				class:is-last-column={cell.cellIndex % COLS === COLS - 1}
				data-cell-index={cell.cellIndex}
				onpointerenter={() => handleCellEnter(cell.cellIndex, cell.videos)}
			>
				{#if isHovered && activeVideoSrc}
					<div class="hover-video" transition:scale={{ duration: 220, start: 0.9 }}>
						<div class="hover-video-frame">
							<video
								src={activeVideoSrc}
								muted
								loop
								playsinline
								autoplay
								preload="metadata"
							></video>
							{#if cell.project.name}
								<span class="hover-video-title">{cell.project.name}</span>
							{/if}
						</div>
					</div>
				{/if}
			</div>
		{/each}
	</div>
</div>