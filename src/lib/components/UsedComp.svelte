<script lang="ts">
  import type { Used } from "#lib/types/used.ts";
  import { getUsageIconUrl } from "#lib/images.ts";
  import { projectStore } from "#lib/stores/projectStore.svelte.ts";

  interface Props {
    usage: Used,
    interactable: boolean,
  }

  let { usage, interactable }: Props = $props();
</script>

{#if interactable}
  <li
  class="usage-card"
  onmouseenter={() => (projectStore.hovered_usage_id = usage.id)}
  onmouseleave={() => (projectStore.hovered_usage_id = null)}
  >
  <button
    type="button"
    class={{
      'usage-button': true,
      'is-selected': projectStore.selected_usage_id?.toLowerCase() === usage.id.toLowerCase()
    }}
    aria-label="Filter projects by {usage.name}"
    aria-pressed={projectStore.selected_usage_id?.toLowerCase() === usage.id.toLowerCase()}
    onclick={() => {
      projectStore.selected_usage_id =
        projectStore.selected_usage_id?.toLowerCase() === usage.id.toLowerCase() ? null : usage.id;
    }}
  >
    <img
      src={getUsageIconUrl(usage.icon)}
      class={{ 'github-icon': usage.icon === 'github_dark.svg' }}
      alt=""
      title={usage.name}
      width="40"
      height="40"
      loading="lazy"
      decoding="async"
    />
  </button>
  </li>
{:else}
  <li
    class="usage-card"
  >
    <button
      type="button"
      class={{
        'usage-button': true,
      }}
      aria-label="Filter projects by {usage.name}"
      aria-pressed={projectStore.selected_usage_id?.toLowerCase() === usage.id.toLowerCase()}
    >
      <img
        src={getUsageIconUrl(usage.icon)}
        class={{ 'github-icon': usage.icon === 'github_dark.svg' }}
        alt={usage.name}
        title={usage.name}
        width="40"
        height="40"
        loading="lazy"
        decoding="async"
      />
    </button>
  </li>
{/if}

