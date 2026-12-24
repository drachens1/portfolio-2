import type { ProjectSettings, Project, Projects, ProjectLayout } from '#lib/types/project.ts';
import projects_data from '#lib/data/projects.json';
import project_settings from '#lib/data/project_settings.json';
import project_layout from '#lib/data/project_layout.json';
import { SvelteMap } from 'svelte/reactivity';

export class ProjectsStore {
	project_settings = $state<ProjectSettings>(project_settings as ProjectSettings);
	project_layout = $state<ProjectLayout>(project_layout as unknown as ProjectLayout);
	projects = $state<Projects>(projects_data as Projects);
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

