
export interface Project {
    name: string,
    image: string,
    videos: string[],
}

export interface Projects {
    projects: Project[]
}

export interface ProjectsData {
    columns: number,
}
