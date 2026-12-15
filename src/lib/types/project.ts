
export interface Project {
    name: string,
    image: string,
    videos: string[],
}

export interface Projects {
    rows: number;
    columns: number;
    projects: Project[]
}

export interface ProjectsData {
    columns: number,
}
