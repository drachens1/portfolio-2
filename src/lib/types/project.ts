
export interface Project {
    name: string,
    url_name: string,
    github?: GithubLink[],
    site?: string,
    image: string[],
    videos: string[],
    description: string,
}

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
    seed: number;
    screen_dimensions: ScreenPreset[];
    videos: string[];
}

export interface MosaicCell {
    project: Project;
    videos: string[];
    activeVideoSrc: string;
    cellIndex: number;
}
