<script lang="ts">
  import Sidenav from '$components/cogestione/Sidenav.svelte'

  const { children, data } = $props()

  let { user, organizerActivity, showLeaderboard } = data
</script>

<main>
    <Sidenav {user} {organizerActivity} {showLeaderboard} />

  <div class="container">
    {@render children()}
  </div>
</main>

<style>
  main {
    display: flex;
    min-height: calc(100svh - 200px);
    gap: 40px;
  }

  .container {
    width: 100%;
    min-height: calc(100svh - 200px);
  }

  @media (max-width: 600px) {
    main {
      min-height: calc(100svh - 140px);
      gap: 14px;
    }

    .container {
      min-height: calc(100svh - 140px);
    }
  }
</style>
