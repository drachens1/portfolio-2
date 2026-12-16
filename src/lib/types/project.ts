
export interface Project {
    name: string,
    url_name: string,
    image: string,
    videos: string[],
}

export interface Projects {
    rows: number;
    columns: number;
    projects: Project[]
}
