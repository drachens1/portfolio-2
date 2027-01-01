<script lang="ts">
	import type { Person } from '#lib/types/person.ts';
	import { getDescriptionText } from '#lib/description.ts';

	interface Props {
		person: Person;
	}

	let { person }: Props = $props();
	let structuredData = $derived({
		'@context': 'https://schema.org',
		'@type': 'ProfilePage',
		mainEntity: {
			'@type': 'Person',
			name: person.name,
			jobTitle: person.role || undefined,
			description: getDescriptionText(person.description) || undefined,
			email: person.links.email || undefined,
			sameAs: person.links.github ? [person.links.github] : undefined
		}
	});
</script>

<svelte:head>
	{@html `<script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, '\\u003c')}</script>`}
</svelte:head>