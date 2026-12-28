<script lang="ts">
	import { onMount } from 'svelte';

	const storageKey = 'portfolio-theme';
	let isLight = $state(false);

	function setTheme(light: boolean) {
		const theme = light ? 'light' : 'dark';
		document.documentElement.dataset.theme = theme;
		try {
			localStorage.setItem(storageKey, theme);
		} catch {
			// The current theme still applies when browser storage is unavailable.
		}
	}

	onMount(() => {
		try {
			isLight = localStorage.getItem(storageKey) === 'light';
		} catch {
			isLight = false;
		}
		document.documentElement.dataset.theme = isLight ? 'light' : 'dark';
	});

	function toggleTheme() {
		isLight = !isLight;
		setTheme(isLight);
	}
</script>

<button
	type="button"
	class="theme-toggle"
	aria-label="Toggle light mode"
	aria-pressed={isLight}
	onclick={toggleTheme}
>
	<span aria-hidden="true">{isLight ? '☾' : '☀'}</span>
	{isLight ? 'Dark mode' : 'Light mode'}
</button>
