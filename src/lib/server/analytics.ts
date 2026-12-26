import { appendFile, mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

type SessionSummary = {
	firstSeen: string;
	lastSeen: string;
	totalPageviews: number;
	pageViewsByPath: Record<string, number>;
	projects: string[];
	projectViews: Record<string, number>;
	visitedMultipleProjects: boolean;
};

type AnalyticsData = {
	schemaVersion: 1;
	sessions: Record<string, SessionSummary>;
};

let pendingWrite: Promise<void> = Promise.resolve();

export function recordVisit(path: string, sessionId: string): Promise<void> {
	const write = pendingWrite.then(() => saveVisit(path, sessionId));
	pendingWrite = write.catch(() => {});
	return write;
}

async function saveVisit(path: string, sessionId: string): Promise<void> {
	const summaryPath = resolve(process.env.ANALYTICS_FILE ?? 'analytics-data/sessions.json');
	const eventsPath = resolve(
		process.env.ANALYTICS_EVENTS_FILE ?? join(dirname(summaryPath), 'events.jsonl')
	);
	if (summaryPath === eventsPath) throw new Error('Analytics files must use different paths');
	await mkdir(dirname(summaryPath), { recursive: true });
	await mkdir(dirname(eventsPath), { recursive: true });

	let data: AnalyticsData;
	try {
		data = JSON.parse(await readFile(summaryPath, 'utf8')) as AnalyticsData;
	} catch (error) {
		if (hasErrorCode(error, 'ENOENT')) {
			data = { schemaVersion: 1, sessions: {} };
		} else {
			throw error;
		}
	}

	if (data.schemaVersion !== 1 || typeof data.sessions !== 'object' || data.sessions === null) {
		throw new Error('Analytics summary has an unsupported format');
	}

	const timestamp = new Date().toISOString();
	const session = (data.sessions[sessionId] ??= {
		firstSeen: timestamp,
		lastSeen: timestamp,
		totalPageviews: 0,
		pageViewsByPath: {},
		projects: [],
		projectViews: {},
		visitedMultipleProjects: false
	});
	session.lastSeen = timestamp;
	session.totalPageviews += 1;
	session.pageViewsByPath[path] = (session.pageViewsByPath[path] ?? 0) + 1;

	const projectSlug = path.startsWith('/project/') ? path.slice('/project/'.length) : undefined;
	if (projectSlug) {
		if (!session.projects.includes(projectSlug)) session.projects.push(projectSlug);
		session.projectViews[projectSlug] = (session.projectViews[projectSlug] ?? 0) + 1;
		session.visitedMultipleProjects = session.projects.length > 1;
	}

	const temporaryPath = `${summaryPath}.${process.pid}.tmp`;
	await writeFile(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, { mode: 0o600 });
	try {
		await appendFile(eventsPath, `${JSON.stringify({ timestamp, sessionId, path })}\n`, {
			mode: 0o600
		});
		await rename(temporaryPath, summaryPath);
	} catch (error) {
		await unlink(temporaryPath).catch(() => {});
		throw error;
	}
}

function hasErrorCode(error: unknown, code: string): boolean {
	return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
}