<script>
  import MiniProjectsDisplayer from "#lib/components/MiniProjectsDisplayer.svelte";
  import { projectStore } from "#lib/stores/projectStore.svelte.ts";
</script>

<svelte:head>
    <title>Home | Tom Ponton</title>
    <meta
        name="description"
        content={projectStore.metas.pages.home}
    />
</svelte:head>

<section class="welcome-section" aria-labelledby="home-heading">
    <MiniProjectsDisplayer />
    <div class="center-stage">
        <div class="center-box">
            <h1 id="home-heading">{projectStore.person.name}</h1>
            <h2>{projectStore.person.role}</h2>
        </div>
    </div>
</section>
