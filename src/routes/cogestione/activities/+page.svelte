<script lang="ts">
  import { goto } from '$app/navigation'
  import slugify from '$lib/utils/slugify'

  const { data } = $props()

  const TYPE_NAMES = {
    individual: 'Individuale',
    team: 'Torneo'
  }

  let query = $state('')

  const matches = $derived(
    data.activities.filter(a => a.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  )

  // Activities without turns have no page to open yet
  const openable = $derived(matches.filter(a => a.turns > 0))

  function openFirstMatch(event: SubmitEvent) {
    event.preventDefault()

    if (openable.length > 0) {
      goto(`/cogestione/activities/${slugify(openable[0].name)}`)
    }
  }
</script>

<svelte:head>
  <title>Bea - Attività</title>
</svelte:head>

<div class="container">
  <header>
    <h1>Attività</h1>

    <form onsubmit={openFirstMatch}>
      <input
        type="search"
        bind:value={query}
        placeholder="Cerca un'attività"
        aria-label="Cerca un'attività"
        autocomplete="off"
        spellcheck="false"
      >
    </form>
  </header>

  {#if matches.length === 0}
    <p class="empty">Nessuna attività trovata</p>
  {:else}
    <div class="table">
      <div class="row head-row">
        <div class="cell name">Attività</div>
        <div class="cell type">Tipo</div>
        <div class="cell count">Iscritti</div>
      </div>

      {#each matches as activity (activity.name)}
        {#if activity.turns > 0}
          <a class="row link" href="/cogestione/activities/{slugify(activity.name)}">
            <div class="cell name">{activity.name}</div>
            <div class="cell type">{TYPE_NAMES[activity.type]}</div>
            <div class="cell count">{activity.participants}</div>
          </a>
        {:else}
          <div class="row disabled" title="Nessun turno configurato">
            <div class="cell name">{activity.name}</div>
            <div class="cell type">{TYPE_NAMES[activity.type]}</div>
            <div class="cell count">Nessun turno</div>
          </div>
        {/if}
      {/each}
    </div>
  {/if}
</div>

<style>
  .container {
    display: flex;
    flex-direction: column;
    gap: 30px;
  }

  header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
  }

  h1 {
    font-size: max(30px, 18px + 1.25vw);
    color: var(--red);
    filter: brightness(1.4);
  }

  /* Same search box as the classes page */
  form {
    width: min(300px, 100%);
  }

  input {
    width: 100%;
    padding: 14px 16px;
    border: 0;
    border-radius: 10px;
    background-color: var(--white);
    color: var(--black);
    font-size: 16px;
  }

  .table {
    display: flex;
    flex-direction: column;
    border-radius: 8px;
    overflow: hidden;
  }

  .row {
    display: flex;
    gap: 20px;
    align-items: center;
    padding: 18px 20px;
    color: var(--white);
    font-size: max(16px, 10px + 0.5vw);
  }

  .row:nth-child(odd) {
    background-color: var(--grey);
  }

  .link:hover {
    background-color: #282828;
  }

  .link:hover .name {
    color: var(--red);
    filter: brightness(1.4);
  }

  .cell {
    font-weight: normal;
  }

  .head-row .cell {
    font-weight: bold;
  }

  .name {
    flex: 1;
  }

  .type {
    width: 120px;
    color: #999;
  }

  .count {
    width: 110px;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .head-row .type {
    color: var(--white);
  }

  .disabled .cell {
    color: #777;
  }

  .empty {
    color: #999;
    font-size: 16px;
    font-weight: normal;
  }

  @media (max-width: 600px) {
    .container {
      gap: 25px;
    }

    form {
      width: 100%;
    }

    .row {
      padding: 14px 15px;
      gap: 15px;
    }

    .type {
      display: none;
    }

    .count {
      width: auto;
    }
  }
</style>
