<script lang="ts">
  import { projectStore } from "#lib/stores/projectStore.svelte.ts";
    import type { Project } from "#lib/types/project.ts";

    interface Props {
        project_name: string
    }

    let { project_name }: Props = $props();

    let project = $derived(projectStore.get_project_from_name(project_name)); 
</script>

<div class="not-found">
    <h1>Project not found</h1>
</div>


