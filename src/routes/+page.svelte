<script>
  import MiniProjectsDisplayer from "#lib/components/MiniProjectsDisplayer.svelte";
  import { projectStore } from "#lib/stores/projectStore.svelte.ts";
</script>

<svelte:head>
    <title>Home | Tom Ponton</title>
    <meta
        name="description"
        content={projectStore.person
            ? `Explore ${projectStore.person.name}'s portfolio of projects and technologies. ${projectStore.person.role}.`
            : 'Explore a personal portfolio of projects, skills, and background.'}
    />
</svelte:head>

<section class="welcome-section" aria-labelledby="home-heading">
    <MiniProjectsDisplayer />
    <div class="center-stage">
        <div class="center-box">
            <h1 id="home-heading">{projectStore.person?.name ?? 'Tom Ponton'}</h1>
            {#if projectStore.person?.role}
                <h2>{projectStore.person.role}</h2>
            {/if}
        </div>
    </div>
</section>
