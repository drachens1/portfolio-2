import type { Project, Projects } from '#lib/types/project.ts';
import rawData from '#lib/data/projects.json';
import { SvelteMap } from 'svelte/reactivity';

export class ProjectsStore {
	projects = $state<Projects>(rawData as Projects);
	project_names = new SvelteMap<string, number>();

	constructor() {
		this.rebuildIndex();
	}

	rebuildIndex() {
		this.project_names.clear();
		this.projects.projects.forEach((project, index) => {
			this.project_names.set(project.url_name, index);
		});
	}

	get_project_from_name(name: string): Project | undefined {
		const index = this.project_names.get(name);
		return index === undefined ? undefined : this.projects.projects[index];
	}
}

export const projectStore = new ProjectsStore();

