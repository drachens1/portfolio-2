<script lang="ts">
  import type { Used } from "#lib/types/project.ts";
  import { projectStore } from "#lib/stores/projectStore.svelte.ts";

  interface Props {
    usage: Used;
  }

  let { usage }: Props = $props();
</script>

<li
  class="usage-card"
  onmouseenter={() => (projectStore.hovered_usage_id = usage.id)}
  onmouseleave={() => (projectStore.hovered_usage_id = null)}
>
  <button
    type="button"
    class="usage-button"
    class:is-selected={projectStore.selected_usage_id?.toLowerCase() === usage.id.toLowerCase()}
    aria-label="Filter projects by {usage.name}"
    aria-pressed={projectStore.selected_usage_id?.toLowerCase() === usage.id.toLowerCase()}
    onclick={() => {
      projectStore.selected_usage_id =
        projectStore.selected_usage_id?.toLowerCase() === usage.id.toLowerCase() ? null : usage.id;
    }}
  >
    <img src='/icons/{usage.icon}' alt="" title={usage.name} width="48" height="48" loading="lazy" decoding="async" />
  </button>
</li>

