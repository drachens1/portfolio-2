<script lang="ts">
  import type { Project } from "#lib/types/project.ts";

  interface Props {
    project: Project
  }

  let { project }: Props = $props();
</script>

<a href={`/project/${encodeURIComponent(project.url_name)}`}>
  <div class="project">
      {#if project.image}
          <img src="/images/{project.image}" alt={project.name}>
      {:else}
          <div class="project-image-placeholder" aria-hidden="true"></div>
      {/if}
      <h3>
          {project.name}
      </h3>
  </div>
</a>
