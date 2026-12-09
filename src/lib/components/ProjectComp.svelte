<script lang="ts">
  import type { Project } from "#lib/types/project.ts";


  interface Props {
    project: Project
  }

  let { project }: Props = $props();



</script>

<div class="project">
    <h3>
        {project.name}
    </h3>
    <img src={project.image}>
</div>
