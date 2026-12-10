import type { Projects } from '#lib/types/project.ts';
import rawData from '#lib/data/projects.json';

export class ProjectsStore {
	projects = $state<Projects>(rawData as Projects);
}

export const projectStore = new ProjectsStore();

