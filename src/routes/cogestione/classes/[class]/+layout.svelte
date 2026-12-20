<script lang="ts">
  import { page } from '$app/stores'

  const { children } = $props()
</script>

<!-- SvelteKit reuses the page when only the class changes (e.g. from another class to one's own in the sidenav),
     so it's remounted to start over with the new data and the first slot -->
{#key $page.params.class}
  {@render children()}
{/key}
