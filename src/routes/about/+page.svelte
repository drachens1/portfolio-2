<script lang="ts">
	import tp from '#lib/assets/favicons/favicon.svg';
	import { projectStore } from '#lib/stores/projectStore.svelte.ts';
	import { getUsageIconUrl } from '#lib/images.ts';
	import ProjectComp from '#lib/components/ProjectComp.svelte';
	import PersonStructuredData from '#lib/components/PersonStructuredData.svelte';
	import { getDescriptionText, parseDescriptionHeading } from '#lib/description.ts';

	let person = $derived(projectStore.person);
	let primarySkills = $derived(
		person.skills.primary
			.map((id) => projectStore.usages.find((usage) => usage.id === id))
			.filter((usage) => usage !== undefined)
	);
	let toolingSkills = $derived(
		person.skills.tooling
			.map((id) => projectStore.tools.find((tool) => tool.id === id))
			.filter((tool) => tool !== undefined)
	);
	let currentProjects = $derived(
		person.current
			.map((urlName) => projectStore.get_project_from_name(urlName))
			.filter((project) => project !== undefined)
	);
	let favouriteProjects = $derived(
		person.favourites
			.map((urlName) => projectStore.get_project_from_name(urlName))
			.filter((project) => project !== undefined)
	);
</script>

<PersonStructuredData person={person} />

<svelte:head>
	<title>About | Tom Ponton</title>
	<meta
		name="description"
		content={projectStore.person
			? `Learn more about ${projectStore.person.name}, their work as a ${projectStore.person.role}, and their background. ${getDescriptionText(projectStore.person.description)}`
			: 'Learn about the portfolio owner, their work, and background.'}
	/>
</svelte:head>

<div class="about">
	<div class="about-intro">
		<h1>{projectStore.person.name}</h1>
		<h2>{projectStore.person.role}</h2>
		{#each projectStore.person.description as description}
			{#if parseDescriptionHeading(description)}
				<svelte:element this={`h${parseDescriptionHeading(description)?.level ?? 2}`}>
					{parseDescriptionHeading(description)?.text}
				</svelte:element>
			{:else}
				<p>{description}</p>
			{/if}
		{/each}
	</div>
	<aside class="about-details">
		<section class="about-contact" aria-labelledby="contact-heading">
			<div>
				<h2 id="contact-heading">Contact me</h2>
				<a href={`mailto:${person.links.email}`}>{person.links.email}</a>
				<a href={person.links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
			</div>
			<img class="about-logo" src={tp} alt="TP logo" width="160" height="160" />
		</section>
		<div class="about-skills">
			<section aria-labelledby="primary-skills-heading">
				<h2 id="primary-skills-heading">Main languages</h2>
				<ul>
					{#each primarySkills as skill (skill.id)}
						<li>
							{#if skill.icon}
								<img src={getUsageIconUrl(skill.icon)} alt="" width="32" height="32" />
							{/if}
							<span>{skill.name}</span>
						</li>
					{/each}
				</ul>
			</section>
			<section aria-labelledby="tooling-skills-heading">
				<h2 id="tooling-skills-heading">Main tools</h2>
				<ul>
					{#each toolingSkills as tool (tool.id)}
						<li>
							{#if tool.icon}
								<img src={getUsageIconUrl(tool.icon)} alt="" width="32" height="32" />
							{/if}
							<span>{tool.name}</span>
						</li>
					{/each}
				</ul>
			</section>
		</div>

		<div class="projects about-projects">
			<section>
				<h2>Current Projects</h2>
				{#each currentProjects as project (project.url_name)}
					<ProjectComp {project} prioritizeImage={true} />
				{/each}
			</section>
			<section>
				<h2>Favourite Projects</h2>
				{#each favouriteProjects as project (project.url_name)}
					<ProjectComp {project} prioritizeImage={true} />
				{/each}
			</section>
		</div>
	</aside>
</div>

<style>
	.about {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(16rem, 0.65fr);
		align-items: start;
		gap: 2rem;
		width: min(76rem, calc(100% - 2rem));
		margin: clamp(2rem, 6vw, 5rem) auto;
		padding: 1.5rem;
		text-align: left;
	}

	.about-intro h1 {
		margin-top: 0;
	}

	.about-logo {
		width: clamp(5rem, 10vw, 8rem);
		height: auto;
		margin: 0;
	}

	.about-details {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		min-width: 0;
	}

	.about-contact,
	.about-skills,
	.about-projects {
		padding: 1.25rem;
		background-color: var(--surface-muted);
		border: 1px solid var(--surface-border);
		border-radius: 1rem;
	}

	.about-contact h2 {
		margin-top: 0;
		margin-bottom: 0.75rem;
	}

	.about-contact {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: 1rem;
	}

	.about-contact a {
		display: block;
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.about-contact a + a {
		margin-top: 0.5rem;
	}

	.about-skills {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.about-skills h2,
	.about-projects h2 {
		margin-top: 0;
		margin-bottom: 0.75rem;
	}

	.about-skills ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.about-skills li {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 0.75rem;
		border: 1px solid var(--surface-border);
		border-radius: 999px;
	}

	.about-skills img {
		width: 2rem;
		height: 2rem;
		object-fit: contain;
	}

	.about-projects {
		grid-template-columns: minmax(0, 1fr);
		gap: 1.25rem;
		width: 100%;
		margin: 0;
	}

	.about-projects section {
		min-width: 0;
	}

	@media (max-width: 700px) {
		.about {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
