<script lang="ts">
  import ProjectComp from "#lib/components/ProjectComp.svelte";
  import { projectStore } from "#lib/stores/projectStore.svelte.ts";

    let projects = $derived(projectStore.projects)
</script>

<div class="projects">
    {#each projects.projects as project}
        <ProjectComp {project}></ProjectComp>
    {/each}
</div>