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
</style>