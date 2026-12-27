
export interface Person {
    name: string, //Idk ok I know my name won't change but nice ig, maybe ill marry :)))
    links: Links,
    role: string, 
    description: string[],
    tagline: string,
    skills: Skills,
    location: string,
    current: string[],
    favourites: string[],
}

export interface Links {
    email: string,
    github: string,
}

export interface Skills {
    primary: string[],
    tooling: string[]
}

