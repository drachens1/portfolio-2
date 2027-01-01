import personData from '#lib/data/person.json';
import projectLayoutData from '#lib/data/project_layout.json';
import projectSettingsData from '#lib/data/project_settings.json';
import projectData from '#lib/data/projects.json';
import usageData from '#lib/data/ive_used.json';
import type { Person } from '#lib/types/person.ts';
import { type ProjectSettings, type Project, type Projects, type ProjectLayout } from '#lib/types/project.ts';
import { SvelteMap } from 'svelte/reactivity';
import type { Used } from '#lib/types/used.ts';
import metasData from '#lib/data/metas.json';
import type { Metas } from '#lib/types/metas.ts';

export class ProjectsStore {
	project_settings = $state<ProjectSettings>(projectSettingsData);
	project_layout = $state<ProjectLayout>(projectLayoutData as unknown as ProjectLayout);
	projects = $state<Projects>(projectData);
	usages = $state<Used[]>(usageData.coding);
	tools = $state<Used[]>(usageData.tooling);
	hovered_usage_id = $state<string | null>(null);
	selected_usage_id = $state<string | null>(null);
	person = $state<Person>(personData);
	project_names = new SvelteMap<string, number>();
	metas = $state<Metas>(metasData);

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

	get_usages_for_project(project: Project): Used[] {
		const usedIds = new Set((project.used ?? []).map((id) => id.toLowerCase()));
		return this.usages.filter((usage) => usedIds.has(usage.id.toLowerCase()));
	}
}

export const projectStore = new ProjectsStore();

