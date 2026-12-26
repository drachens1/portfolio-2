<script lang="ts">
	import { afterNavigate } from '$app/navigation';

	const sessionStorageKey = 'portfolio-analytics-session';
	const sessionIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

	function getSessionId(): string | undefined {
		try {
			const existing = sessionStorage.getItem(sessionStorageKey);
			if (existing && sessionIdPattern.test(existing)) return existing;

			const sessionId = crypto.randomUUID();
			sessionStorage.setItem(sessionStorageKey, sessionId);
			return sessionId;
		} catch {
			return undefined;
		}
	}

	afterNavigate(({ to }) => {
		if (!to) return;
		const sessionId = getSessionId();
		if (!sessionId) return;

		void fetch('/api/visit', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ path: to.url.pathname, sessionId }),
			keepalive: true
		}).catch(() => {});
	});
</script>