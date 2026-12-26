import type { RequestHandler } from './$types';
import projectData from '#lib/data/projects.json';

const siteOrigin = 'https://tomponton.co.uk';

function escapeXml(value: string) {
	return value.replace(/[<>&'\"]/g, (character) => {
		const entities: Record<string, string> = {
			'&': '&amp;',
			'<': '&lt;',
			'>': '&gt;',
			'"': '&quot;',
			"'": '&apos;'
		};
		return entities[character];
	});
}

export const prerender = true;

export const GET: RequestHandler = () => {
	if (!Array.isArray(projectData.projects)) {
		throw new Error('Project data must contain a projects array');
	}

	const projectPaths = projectData.projects
		.map((project: unknown) => {
			if (typeof project !== 'object' || project === null || !('url_name' in project)) {
				return undefined;
			}
			return project.url_name;
		})
		.filter((urlName): urlName is string =>
			typeof urlName === 'string' && /^[\p{L}\p{N}._~-]+$/u.test(urlName)
		)
		.map((urlName) => `/project/${encodeURIComponent(urlName)}`);

	const paths = [...new Set(['/', '/about', '/projects', ...projectPaths])];
	const urls = paths
		.map((path) => `\t<url><loc>${escapeXml(new URL(path, `${siteOrigin}/`).href)}</loc></url>`)
		.join('\n');
	const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

	return new Response(sitemap, {
		headers: {
			'content-type': 'application/xml; charset=utf-8'
		}
	});
};