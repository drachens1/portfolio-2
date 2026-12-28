<script>
  let { threshold = 300 } = $props();
  let showTop = $state(false);

  function handleScroll() {
    showTop = window.scrollY > threshold;
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
</script>

<svelte:window onscroll={handleScroll} />

{#if showTop}
  <button
    type="button"
    class="floating-top"
    aria-label="Back to top"
    onclick={scrollToTop}
  >
    ↑ Top
  </button>
{/if}

<style>
  .floating-top {
    position: fixed;
    right: 1.25rem;
    bottom: 1.25rem;
    padding: 0.6rem 0.9rem;
    border: 1px solid var(--floating-border);
    border-radius: 999px;
    background: var(--floating-background);
    color: var(--floating-foreground);
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    z-index: 40;
  }

  .floating-top:hover {
    background: var(--floating-hover);
  }
</style>