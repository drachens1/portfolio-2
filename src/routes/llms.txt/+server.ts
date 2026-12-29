import type { RequestHandler } from './$types';
import personData from '#lib/data/person.json';
import projectData from '#lib/data/projects.json';
import { getDescriptionText } from '#lib/description.ts';

const siteOrigin = 'https://tomponton.co.uk';

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown) {
	return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

function markdownLink(label: string, url: string) {
	return `[${label.replace(/[\\[\]]/g, '\\$&')}](${url})`;
}

function externalUrl(value: unknown) {
	if (typeof value !== 'string') return undefined;
	try {
		const url = new URL(value);
		return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : undefined;
	} catch {
		return undefined;
	}
}

export const prerender = true;

export const GET: RequestHandler = () => {
	const person: Record<string, unknown> = isRecord(personData) ? personData : {};
	const relatedInfo: Record<string, unknown> = isRecord(person.related_info) ? person.related_info : {};

	if (!isRecord(projectData) || !Array.isArray(projectData.projects)) {
		throw new Error('Project data must contain a projects array');
	}

	const name = text(person.name) || 'Portfolio';
	const role = text(person.role);
	const description = Array.isArray(person.description)
		? getDescriptionText(person.description.filter((entry): entry is string => typeof entry === 'string'))
		: text(person.description);
	const introduction = [role, description].filter(Boolean).join('. ');
	const lines = [
		`# ${name}`,
		'',
		introduction ? `> ${introduction}` : `> Personal portfolio of ${name}.`,
		'',
		'## Main pages',
		'',
		`- ${markdownLink('Home', `${siteOrigin}/`)}: Portfolio homepage.`,
		`- ${markdownLink('About', `${siteOrigin}/about`)}: Profile information.`,
		`- ${markdownLink('Projects', `${siteOrigin}/projects`)}: Project collection.`,
		`- ${markdownLink('Sitemap', `${siteOrigin}/sitemap.xml`)}: Current site URL index.`,
		'',
		'## Projects',
		''
	];

	for (const project of projectData.projects) {
		if (!isRecord(project)) continue;
		const projectName = text(project.name);
		const urlName = text(project.url_name);
		if (!projectName || !/^[\p{L}\p{N}._~-]+$/u.test(urlName)) continue;

		const projectUrl = `${siteOrigin}/project/${encodeURIComponent(urlName)}`;
		const projectDescription = text(project.description);
		lines.push(`- ${markdownLink(projectName, projectUrl)}${projectDescription ? `: ${projectDescription}` : ''}`);

		const websiteUrl = externalUrl(project.site);
		if (websiteUrl) lines.push(`  - ${markdownLink('Website', websiteUrl)}`);

		if (Array.isArray(project.github)) {
			for (const githubLink of project.github) {
				if (!isRecord(githubLink)) continue;
				const url = externalUrl(githubLink.url);
				if (url) lines.push(`  - ${markdownLink(text('title' in githubLink ? githubLink.title : undefined) || 'GitHub', url)}`);
			}
		}
	}

	const email = text(relatedInfo.email);
	const githubProfile = externalUrl(relatedInfo.github);
	if (email || githubProfile) {
		lines.push('', '## Contact', '');
		if (email) lines.push(`- Email: ${markdownLink(email, `mailto:${encodeURIComponent(email)}`)}`);
		if (githubProfile) lines.push(`- ${markdownLink('GitHub profile', githubProfile)}`);
	}

	return new Response(`${lines.join('\n')}\n`, {
		headers: {
			'content-type': 'text/plain; charset=utf-8'
		}
	});
};