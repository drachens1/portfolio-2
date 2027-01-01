<script lang="ts">
	import { parseDescriptionFormatting } from '#lib/description.ts';

	interface Props {
		text: string;
	}

	let { text }: Props = $props();
	let parts = $derived(parseDescriptionFormatting(text));
</script>

{#each parts as part}
	{#if part.bold}
		<strong>{part.text}</strong>
	{:else}
		{part.text}
	{/if}
{/each}