<script lang="ts">
  import type { Project } from "#lib/types/project.ts";

  interface Props {
    project: Project
  }

  let { project }: Props = $props();
</script>

<a href={`/project/${encodeURIComponent(project.url_name)}`}>
  <div class="project">
      <h3>
          {project.name}
      </h3>
      <img src="/images/{project.image}" alt={project.name}>
  </div>
</a>
