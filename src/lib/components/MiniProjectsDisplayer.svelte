<script lang="ts">
	import { onMount } from 'svelte';
	import { scale } from 'svelte/transition';
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';
	import type { Project } from '#lib/types/project.ts';
	import projectSettings from '#lib/data/project_settings.json';

	const FALLBACK_MOSAIC_SRC = '/videos/mosaic-grid-1280x720.mp4';
	const mosaicPresets = [
		{ width: 1024, height: 768 },
		{ width: 1280, height: 720 },
		{ width: 1280, height: 800 },
		{ width: 1366, height: 768 },
		{ width: 1440, height: 900 },
		{ width: 1536, height: 864 },
		{ width: 1600, height: 900 },
		{ width: 1920, height: 1080 },
		{ width: 2560, height: 1440 },
		{ width: 360, height: 800 },
		{ width: 390, height: 844 },
		{ width: 414, height: 896 },
		{ width: 768, height: 1024 },
		{ width: 800, height: 1280 },
		{ width: 3840, height: 2160 }
	];

	let viewport = $state({ width: 1280, height: 720 });
	let projects = $derived(projectStore.projects);

	function getGridDimensions(width: number, height: number) {
		return {
			columns: Math.min(
				projectSettings.columns,
				Math.max(1, Math.floor((width + projectSettings.tile_gap_x) / (projectSettings.tile_width + projectSettings.tile_gap_x)))
			),
			rows: Math.min(
				projectSettings.rows,
				Math.max(1, Math.floor((height + projectSettings.tile_gap_y) / (projectSettings.tile_height + projectSettings.tile_gap_y)))
			)
		};
	}

	function getMosaicPreset(width: number, height: number, columns: number, rows: number) {
		return mosaicPresets
			.map((preset) => ({ ...preset, ...getGridDimensions(preset.width, preset.height) }))
			.sort((a, b) => {
				const aLayoutDistance = Math.abs(a.columns - columns) + Math.abs(a.rows - rows);
				const bLayoutDistance = Math.abs(b.columns - columns) + Math.abs(b.rows - rows);
				if (aLayoutDistance !== bLayoutDistance) return aLayoutDistance - bLayoutDistance;
				return Math.abs(a.width - width) + Math.abs(a.height - height) - Math.abs(b.width - width) - Math.abs(b.height - height);
			})[0];
	}

	function seededShuffle<T>(items: T[], seed: number): T[] {
		const shuffled = [...items];
		let state = seed >>> 0;

		for (let index = shuffled.length - 1; index > 0; index--) {
			state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
			const target = state % (index + 1);
			[shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
		}

		return shuffled;
	}

	let grid = $derived(getGridDimensions(viewport.width, viewport.height));
	const COLS = $derived(grid.columns);
	const rows = $derived(grid.rows);
	const cellCount = $derived(rows * COLS);
	const mosaicWidth = $derived(COLS * projectSettings.tile_width + (COLS - 1) * projectSettings.tile_gap_x);
	const mosaicHeight = $derived(rows * projectSettings.tile_height + (rows - 1) * projectSettings.tile_gap_y);
	let mosaicPreset = $derived(getMosaicPreset(viewport.width, viewport.height, COLS, rows));
	let failedMosaicSrc = $state<string | null>(null);
	let mosaicSrc = $derived.by(() => {
		const desiredSrc = mosaicPreset
			? `/videos/mosaic-grid-${mosaicPreset.width}x${mosaicPreset.height}.mp4`
			: FALLBACK_MOSAIC_SRC;
		return desiredSrc === failedMosaicSrc ? FALLBACK_MOSAIC_SRC : desiredSrc;
	});

	let hoveredCell = $state<number | null>(null);

	onMount(() => {
		const updateViewport = () => {
			const nextViewport = { width: window.innerWidth, height: window.innerHeight };
			if (nextViewport.width !== viewport.width || nextViewport.height !== viewport.height) {
				viewport = nextViewport;
				hoveredCell = null;
			}
		};

		window.addEventListener('resize', updateViewport);
		updateViewport();

		return () => window.removeEventListener('resize', updateViewport);
	});

	function handleMosaicError() {
		if (mosaicSrc !== FALLBACK_MOSAIC_SRC) failedMosaicSrc = mosaicSrc;
	}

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

		const unsortedCells = Array.from({ length: cellCount }, (_, idx) => {
			const { project, videos } = projectsWithVideos[idx % projectsWithVideos.length];
			const baseClipIdx = Math.floor(idx / projectsWithVideos.length) % videos.length;
			return {
				project,
				videos,
				baseClipIdx
			};
		});
		const seed = projectSettings.seed + (mosaicPreset?.width ?? viewport.width) * 65537 + (mosaicPreset?.height ?? viewport.height);
		return seededShuffle(unsortedCells, seed).map((cell, cellIndex) => ({ ...cell, cellIndex }));
	});

</script>

<div class="mini-container" style={`aspect-ratio: ${mosaicWidth} / ${mosaicHeight};`}>
	{#key mosaicSrc}
		<video
			class="mosaic-bg"
			src={mosaicSrc}
			muted
			loop
			playsinline
			autoplay
			preload="metadata"
			onerror={handleMosaicError}
			style="object-position: top left;"
		></video>
	{/key}

	<div
		class="hover-grid"
		style={`grid-template-columns: repeat(${COLS}, minmax(0, 1fr)); grid-template-rows: repeat(${rows}, minmax(0, 1fr)); column-gap: ${projectSettings.tile_gap_x}px; row-gap: ${projectSettings.tile_gap_y}px;`}
		onpointerleave={handleCellLeave}
	>
		{#each cells as cell (cell.cellIndex)}
			{@const isHovered = hoveredCell === cell.cellIndex}
			{@const activeVideoSrc = cell.videos[cell.baseClipIdx]}

			<a
				href={`/project/${encodeURIComponent(cell.project.url_name)}`}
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
			</a>
		{/each}
	</div>
</div>