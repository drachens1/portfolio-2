
export interface Project {
    name: string,
    used?: string[],
    url_name: string,
    github?: GithubLink[],
    site?: string,
    image: ProjectImageData[],
    videos?: string[],
    description: string[],
}

export interface ProjectImage {
    alt?: string,
    src: string,
    description: string,
}

export type ProjectImageData = string | ProjectImage;

export interface Projects {
    rows: number;
    columns: number;
    projects: Project[]
}

export interface GithubLink {
    title?: string,
    url: string,
}

export interface ScreenPreset {
    width: number;
    height: number;
}

export interface ProjectSettings {
    rows: number;
    columns: number;
    tile_width: number;
    tile_height: number;
    tile_gap_x: number;
    tile_gap_y: number;
    fps: number;
    crf: number;
    clip_seconds: number;
    seed: number;
    random?: boolean;
    screen_dimensions: ScreenPreset[];
    videos?: string[];
}

export interface MosaicCell {
    project: Project;
    videos: string[];
    activeVideoSrc: string;
    cellIndex: number;
}

export type ProjectCellTuple = readonly [projectIndex: number, videoIndex: number];

export interface ProjectSize {
	columns: number;
	rows: number;
	cells?: Array<ProjectCellTuple | null>;
}

export interface ProjectLayout {
	screens: Record<string, ProjectSize>;
	cells: Array<ProjectCellTuple | null>;
}
