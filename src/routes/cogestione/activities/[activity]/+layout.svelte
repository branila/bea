<script lang="ts">
  import { page } from '$app/stores'

  const { children } = $props()
</script>

<!-- SvelteKit reuses the page when only the activity changes (e.g. from another activity to the organizer's one
     in the sidenav), so it's remounted to start over with the new data, first turn and first page included -->
{#key $page.params.activity}
  {@render children()}
{/key}
