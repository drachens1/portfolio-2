import type { EntryGenerator } from './$types';
import type { PageServerLoad } from './$types';
import person from '#lib/data/person.json';
import projects from '#lib/data/projects.json';
import { getDescriptionText } from '#lib/description.ts';

export const entries: EntryGenerator = () =>
	projects.projects.map((project) => ({ project_name: project.url_name }));

export const load: PageServerLoad = ({ params }) => {
	const project = projects.projects.find((item) => item.url_name === params.project_name);

	return {
		title: project ? `${project.name} | ${person.name}` : `Project Not Found | ${person.name}`,
		description: project
			? project.meta || getDescriptionText(project.description) || `Explore ${project.name}, a project by ${person.name}.`
			: 'Explore a portfolio project, including its details, images, and technologies.'
	};
};