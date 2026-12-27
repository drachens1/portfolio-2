import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { recordVisit } from '#lib/server/analytics.ts';

export const prerender = false;

const projectPath = /^\/project\/[A-Za-z0-9._~%-]{1,120}$/;
const sessionIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const POST: RequestHandler = async ({ request }) => {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Invalid request body' }, { status: 400 });
	}

	const path =
		typeof body === 'object' && body !== null && 'path' in body ? body.path : undefined;
	const sessionId =
		typeof body === 'object' && body !== null && 'sessionId' in body ? body.sessionId : undefined;
	if (
		typeof path !== 'string' ||
		(path !== '/' && path !== '/about' && path !== '/projects' && !projectPath.test(path)) ||
		typeof sessionId !== 'string' ||
		!sessionIdPattern.test(sessionId)
	) {
		return json({ error: 'Invalid page path or session ID' }, { status: 400 });
	}

	try {
		await recordVisit(path, sessionId);
		return new Response(null, { status: 204 });
	} catch (error) {
		console.error('Unable to store pageview analytics', error);
		return json({ error: 'Unable to record pageview' }, { status: 500 });
	}
};