import { createHash } from 'node:crypto';
import type { Handle } from '@sveltejs/kit/hooks';

const notModifiedHeaders = ['cache-control', 'content-location', 'date', 'expires', 'vary'];

function ifNoneMatchMatches(header: string, etag: string) {
	return header.trim() === '*' || header.split(',').some((candidate) => {
		return candidate.trim().replace(/^W\//, '') === etag;
	});
}

export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	const cacheControl = response.headers.get('cache-control') ?? '';
	if (
		response.status !== 200 ||
		(event.request.method !== 'GET' && event.request.method !== 'HEAD') ||
		response.headers.has('etag') ||
		/\bno-store\b/i.test(cacheControl)
	) {
		return response;
	}

	const body = await response.clone().arrayBuffer();
	const etag = `"${createHash('sha256').update(Buffer.from(body)).digest('base64url')}"`;
	const headers = new Headers(response.headers);
	headers.set('etag', etag);

	const ifNoneMatch = event.request.headers.get('if-none-match');
	if (ifNoneMatch && ifNoneMatchMatches(ifNoneMatch, etag)) {
		const headers = new Headers({ etag });
		for (const name of notModifiedHeaders) {
			const value = response.headers.get(name);
			if (value) headers.set(name, value);
		}
		for (const cookie of response.headers.getSetCookie()) {
			headers.append('set-cookie', cookie);
		}

		return new Response(null, { status: 304, headers });
	}

	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers
	});
};