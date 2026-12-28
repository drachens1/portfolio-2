<script lang="ts">
	import { onMount } from 'svelte';
	import { scale } from 'svelte/transition';
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';
	import type { Project, ProjectSize } from '#lib/types/project.ts';

	interface ScreenPreset {
		width: number;
		height: number;
	}

	type LayoutScreen = ProjectSize;

	interface MosaicCell {
		project: Project;
		videos: string[];
		activeVideoSrc: string;
		cellIndex: number;
	}

	const videoAssetUrls = import.meta.glob('/src/lib/assets/videos/optimised/*.mp4', {
		eager: true,
		query: '?url',
		import: 'default'
	}) as Record<string, string>;
	const themedMosaicPresets = new Set([
		'1024x768',
		'1280x720',
		'1280x800',
		'1366x768',
		'1440x900',
		'1536x864',
		'1600x900',
		'1920x1080',
		'2560x1440',
		'3840x2160',
		'360x800',
		'390x844',
		'414x896',
		'768x1024',
		'800x1280',
		'800x360',
		'844x390',
		'896x414'
	]);

	let viewport = $state({ width: 1280, height: 720 });
	let hasMeasuredViewport = $state(false);
	let theme = $state<'light' | 'dark'>('dark');
	let projects = $derived(projectStore.projects);
	let settings = $derived(projectStore.project_settings);
	let layoutManifest = $derived(projectStore.project_layout);

	let mosaicPresets = $derived<ScreenPreset[]>(settings.screen_dimensions ?? []);
	let presetNameSet = $derived(
		new Set([
			'mosaic-grid.mp4',
			...mosaicPresets.map((p) => `mosaic-grid-${p.width}x${p.height}.mp4`)
		])
	);

	function getGridDimensions(width: number, height: number) {
		const stepX = settings.tile_width + settings.tile_gap_x;
		const stepY = settings.tile_height + settings.tile_gap_y;

		return {
			columns: Math.min(
				Math.max(1, settings.columns),
				Math.max(1, stepX > 0 ? Math.floor((width + settings.tile_gap_x) / stepX) : 1)
			),
			rows: Math.min(
				Math.max(1, settings.rows),
				Math.max(1, stepY > 0 ? Math.floor((height + settings.tile_gap_y) / stepY) : 1)
			)
		};
	}

	function getMosaicPresetEntry(
		width: number,
		height: number,
		columns: number,
		rows: number,
		presets: ScreenPreset[],
		screens: Record<string, LayoutScreen | undefined>
	) {
		if (presets.length === 0) return undefined;

		return presets
			.map((preset, index) => {
				const manifestScreen = screens[String(index)];
				const dims = manifestScreen
					? { columns: manifestScreen.columns, rows: manifestScreen.rows }
					: getGridDimensions(preset.width, preset.height);

				return {
					index,
					preset,
					...dims
				};
			})
			.sort((a, b) => {
				const aLayoutDistance = Math.abs(a.columns - columns) + Math.abs(a.rows - rows);
				const bLayoutDistance = Math.abs(b.columns - columns) + Math.abs(b.rows - rows);
				if (aLayoutDistance !== bLayoutDistance) return aLayoutDistance - bLayoutDistance;

				const aAspectDistance = Math.abs(
					a.preset.width / a.preset.height - width / Math.max(1, height)
				);
				const bAspectDistance = Math.abs(
					b.preset.width / b.preset.height - width / Math.max(1, height)
				);
				if (Math.abs(aAspectDistance - bAspectDistance) > 0.05) {
					return aAspectDistance - bAspectDistance;
				}

				return (
					Math.abs(a.preset.width - width) +
					Math.abs(a.preset.height - height) -
					(Math.abs(b.preset.width - width) + Math.abs(b.preset.height - height))
				);
			})[0];
	}

	let fallbackGrid = $derived(getGridDimensions(viewport.width, viewport.height));
	let matchedPreset = $derived(
		getMosaicPresetEntry(
			viewport.width,
			viewport.height,
			fallbackGrid.columns,
			fallbackGrid.rows,
			mosaicPresets,
			layoutManifest?.screens ?? {}
		)
	);
	let activeLayout = $derived<LayoutScreen | undefined>(
		matchedPreset ? layoutManifest?.screens?.[String(matchedPreset.index)] : undefined
	);

	const COLS = $derived(Math.max(1, activeLayout?.columns ?? fallbackGrid.columns));
	const rows = $derived(Math.max(1, activeLayout?.rows ?? fallbackGrid.rows));

	let mosaicSrc = $derived.by(() => {
		if (!hasMeasuredViewport || !matchedPreset) return undefined;

		const { width, height } = matchedPreset.preset;
		const presetName = `${width}x${height}`;
		if (!themedMosaicPresets.has(presetName)) return undefined;

		return videoAssetUrls[
			`/src/lib/assets/videos/optimised/mosaic-grid-${presetName}-${theme}.mp4`
		];
	});

	let hoveredCell = $state<number | null>(null);

	onMount(() => {
		const updateTheme = () => {
			theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
		};
		const themeObserver = new MutationObserver(updateTheme);
		themeObserver.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-theme']
		});
		updateTheme();

		const updateViewport = () => {
			const nextViewport = { width: window.innerWidth, height: window.innerHeight };
			if (nextViewport.width !== viewport.width || nextViewport.height !== viewport.height) {
				viewport = nextViewport;
				hoveredCell = null;
			}
			hasMeasuredViewport = true;
		};
		window.addEventListener('resize', updateViewport);
		updateViewport();

		return () => {
			window.removeEventListener('resize', updateViewport);
			themeObserver.disconnect();
		};
	});

	function cleanVideoName(rawPath: string): string | null {
		if (!rawPath) return null;

		const cleaned = rawPath
			.replace(/^file:\/\/\/?/i, '')
			.split(/[/\\]/)
			.pop()
			?.trim();

		if (!cleaned || presetNameSet.has(cleaned)) {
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
				const videoUrl = videoAssetUrls[`/src/lib/assets/videos/optimised/${name}`];
				if (!videoUrl) continue;

				seen.add(name);
				srcs.push(videoUrl);
			}
		}

		return srcs;
	}

	let deduplicatedProjects = $derived.by<Project[]>(() => {
		const rawProjects = Array.isArray(projects?.projects) ? projects.projects : [];
		const seenNames = new Set<string>();
		const result: Project[] = [];

		for (const project of rawProjects) {
			const normalizedName = project?.name?.trim().toLowerCase();
			if (normalizedName) {
				if (seenNames.has(normalizedName)) continue;
				seenNames.add(normalizedName);
			}
			if (getProjectVideos(project).length > 0) result.push(project);
		}

		return result;
	});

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
		if (!activeLayout || deduplicatedProjects.length === 0) return [];

		const layoutCells = activeLayout.cells ?? layoutManifest.cells;
		const maxCells = Math.min(layoutCells.length, COLS * rows);
		const result: MosaicCell[] = [];

		for (let cellIndex = 0; cellIndex < maxCells; cellIndex++) {
			const slot = layoutCells[cellIndex];
			if (!slot) continue;

			const [projectIndex, videoIndex] = slot;
			const project = deduplicatedProjects[projectIndex];
			if (!project) continue;

			const videos = getProjectVideos(project);
			if (videos.length === 0) continue;

			const activeVideoSrc = videos[videoIndex];
			if (!activeVideoSrc) continue;

			result.push({
				project,
				videos,
				activeVideoSrc,
				cellIndex
			});
		}

		return result;
	});
</script>

<div class={`mini-container cols-${COLS} rows-${rows}`}>
	{#if mosaicSrc}
		{#key mosaicSrc}
			<video
				class="mosaic-bg"
				src={mosaicSrc}
				aria-hidden="true"
				muted
				loop
				playsinline
				autoplay
				preload="metadata"
			></video>
		{/key}
	{/if}

	<div
		class={`hover-grid cols-${COLS} rows-${rows}`}
		role="group"
		aria-label="Project video mosaic links"
		onpointerleave={handleCellLeave}
	>
		{#each cells as cell (cell.cellIndex)}
			<a
				href={`/project/${encodeURIComponent(cell.project.url_name)}`}
				class={{
					'mini-project': true,
					[`cell-column-${(cell.cellIndex % COLS) + 1}`]: true,
					[`cell-row-${Math.floor(cell.cellIndex / COLS) + 1}`]: true,
					'is-hovered': hoveredCell === cell.cellIndex,
					'is-first-column': cell.cellIndex % COLS === 0,
					'is-last-column': cell.cellIndex % COLS === COLS - 1
				}}
				aria-label={`View ${cell.project.name} project`}
				data-cell-index={cell.cellIndex}
				onpointerenter={() => handleCellEnter(cell.cellIndex, cell.videos)}
				onfocus={() => handleCellEnter(cell.cellIndex, cell.videos)}
				onblur={handleCellLeave}
			>
				{#if hoveredCell === cell.cellIndex && cell.activeVideoSrc}
					<div class="hover-video" transition:scale={{ duration: 220, start: 0.9 }}>
						<div class="hover-video-frame">
							<video
								src={cell.activeVideoSrc}
								aria-hidden="true"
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