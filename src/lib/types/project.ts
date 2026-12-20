
export interface Project {
    name: string,
    url_name: string,
    github?: GithubLink[],
    image: string,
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
