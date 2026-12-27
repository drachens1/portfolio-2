import type { EntryGenerator } from './$types';
import type { PageServerLoad } from './$types';
import person from '#lib/data/person.json';
import projects from '#lib/data/projects.json';

export const entries: EntryGenerator = () =>
	projects.projects.map((project) => ({ project_name: project.url_name }));

export const load: PageServerLoad = ({ params }) => {
	const project = projects.projects.find((item) => item.url_name === params.project_name);

	return {
		title: project ? `${project.name} | ${person.name}` : `Project Not Found | ${person.name}`
	};
};