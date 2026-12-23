<script lang="ts">
	import { onMount } from 'svelte';
	import { scale } from 'svelte/transition';
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';
	import type { Project } from '#lib/types/project.ts';

	interface ScreenPreset {
		width: number;
		height: number;
	}

	interface MosaicCell {
		project: Project;
		videos: string[];
		activeVideoSrc: string;
		cellIndex: number;
	}

	let viewport = $state({ width: 1280, height: 720 });
	let projects = $derived(projectStore.projects);
	let settings = $derived(projectStore.project_settings);

	let mosaicPresets = $derived<ScreenPreset[]>(settings.screen_dimensions);
	let presetNameSet = $derived(
		new Set(mosaicPresets.map((p) => `mosaic-grid-${p.width}x${p.height}.mp4`))
	);
	let explicitVideos = $derived<string[]>(settings.videos);

	function getGridDimensions(width: number, height: number) {
		return {
			columns: Math.min(
				settings.columns,
				Math.max(
					1,
					Math.floor(
						(width + settings.tile_gap_x) / (settings.tile_width + settings.tile_gap_x)
					)
				)
			),
			rows: Math.min(
				settings.rows,
				Math.max(
					1,
					Math.floor(
						(height + settings.tile_gap_y) / (settings.tile_height + settings.tile_gap_y)
					)
				)
			)
		};
	}

	function getMosaicPreset(
		width: number,
		height: number,
		columns: number,
		rows: number,
		presets: ScreenPreset[]
	) {
		return presets
			.map((preset) => ({ ...preset, ...getGridDimensions(preset.width, preset.height) }))
			.sort((a, b) => {
				const aLayoutDistance = Math.abs(a.columns - columns) + Math.abs(a.rows - rows);
				const bLayoutDistance = Math.abs(b.columns - columns) + Math.abs(b.rows - rows);
				if (aLayoutDistance !== bLayoutDistance) return aLayoutDistance - bLayoutDistance;
				return (
					Math.abs(a.width - width) +
					Math.abs(a.height - height) -
					Math.abs(b.width - width) -
					Math.abs(b.height - height)
				);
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
	const mosaicWidth = $derived(COLS * settings.tile_width + (COLS - 1) * settings.tile_gap_x);
	const mosaicHeight = $derived(rows * settings.tile_height + (rows - 1) * settings.tile_gap_y);
	let mosaicPreset = $derived(
		getMosaicPreset(viewport.width, viewport.height, COLS, rows, mosaicPresets)
	);
	let mosaicSrc = $derived(
		mosaicPreset
			? `/videos/mosaic-grid-${mosaicPreset.width}x${mosaicPreset.height}.mp4`
			: undefined
	);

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

	function cleanVideoName(rawPath: string): string | null {
		if (!rawPath) return null;

		const cleaned = rawPath
			.replace(/^file:\/\/\/?/i, '')
			.split(/[/\\]/)
			.pop()
			?.trim();

		if (!cleaned || cleaned === 'mosaic-grid.mp4' || presetNameSet.has(cleaned)) {
			return null;
		}
		return cleaned;
	}

	function getProjectVideos(project: Project): string[] {
		const videos = Array.isArray(project?.videos) ? project.videos : [];
		if (videos.length === 0) return [];

		const seen = new Set<string>();
		const srcs: string[] = [];

		for (const raw of videos) {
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

	let cells = $derived.by<MosaicCell[]>(() => {
		const allProjects = projects.projects;
		if (allProjects.length === 0) return [];

		if (explicitVideos.length > 0) {
			const videoToProject = new Map<string, { project: Project; videos: string[] }>();
			for (const project of allProjects) {
				const projVideos = getProjectVideos(project);
				for (const src of projVideos) {
					if (!videoToProject.has(src)) {
						videoToProject.set(src, { project, videos: projVideos });
					}
				}
			}

			const orderedSrcs: string[] = [];
			const seen = new Set<string>();
			for (const raw of explicitVideos) {
				const name = cleanVideoName(raw);
				if (!name) continue;
				const src = `/videos/${name}`;
				if (!seen.has(src)) {
					seen.add(src);
					orderedSrcs.push(src);
				}
			}

			if (orderedSrcs.length > 0) {
				const fallbackProject = allProjects[0];
				return Array.from({ length: cellCount }, (_, cellIndex) => {
					const src = orderedSrcs[cellIndex % orderedSrcs.length];
					const matched = videoToProject.get(src);
					return {
						project: matched?.project ?? fallbackProject,
						videos: matched?.videos ?? [src],
						activeVideoSrc: src,
						cellIndex
					};
				});
			}
		}

		const projectsWithVideos = allProjects
			.map((project) => ({ project, videos: getProjectVideos(project) }))
			.filter(({ videos }) => videos.length > 0);
		if (projectsWithVideos.length === 0) return [];

		const unsortedCells = Array.from({ length: cellCount }, (_, idx) => {
			const { project, videos } = projectsWithVideos[idx % projectsWithVideos.length];
			const baseClipIdx = Math.floor(idx / projectsWithVideos.length) % videos.length;
			return {
				project,
				videos,
				activeVideoSrc: videos[baseClipIdx]
			};
		});
		const seed =
			settings.seed +
			(mosaicPreset?.width ?? viewport.width) * 65537 +
			(mosaicPreset?.height ?? viewport.height);
		return seededShuffle(unsortedCells, seed).map((cell, cellIndex) => ({ ...cell, cellIndex }));
	});
</script>

<div class="mini-container" style={`aspect-ratio: ${mosaicWidth} / ${mosaicHeight};`}>
	{#if mosaicSrc}
		{#key mosaicSrc}
			<video
				class="mosaic-bg"
				src={mosaicSrc}
				muted
				loop
				playsinline
				autoplay
				preload="metadata"
				style="object-position: top left;"
			></video>
		{/key}
	{/if}

	<div
		class="hover-grid"
		style={`grid-template-columns: repeat(${COLS}, minmax(0, 1fr)); grid-template-rows: repeat(${rows}, minmax(0, 1fr)); column-gap: ${settings.tile_gap_x}px; row-gap: ${settings.tile_gap_y}px;`}
		onpointerleave={handleCellLeave}
	>
		{#each cells as cell (cell.cellIndex)}
			{@const isHovered = hoveredCell === cell.cellIndex}

			<a
				href={`/project/${encodeURIComponent(cell.project.url_name)}`}
				class="mini-project"
				class:is-hovered={isHovered}
				class:is-first-column={cell.cellIndex % COLS === 0}
				class:is-last-column={cell.cellIndex % COLS === COLS - 1}
				data-cell-index={cell.cellIndex}
				onpointerenter={() => handleCellEnter(cell.cellIndex, cell.videos)}
			>
				{#if isHovered && cell.activeVideoSrc}
					<div class="hover-video" transition:scale={{ duration: 220, start: 0.9 }}>
						<div class="hover-video-frame">
							<video
								src={cell.activeVideoSrc}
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