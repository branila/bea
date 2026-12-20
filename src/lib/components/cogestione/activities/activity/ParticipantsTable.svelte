<script lang="ts">
  // Numbered list of the students registered to a turn of an individual activity, paginated client-side
  import { tick } from 'svelte'
  import type { User } from '$types'

  const PAGE_SIZE = 50

  const { participants }: {
    participants: Pick<User, 'email' | 'name' | 'surname' | 'class'>[]
  } = $props()

  let page = $state(0)
  let table: HTMLElement

  const pageCount = $derived(Math.ceil(participants.length / PAGE_SIZE))
  const offset = $derived(page * PAGE_SIZE)
  const visible = $derived(participants.slice(offset, offset + PAGE_SIZE))

  // Every page change brings the reader back to the start of the table, wherever they were
  async function goTo(target: number) {
    page = target
    await tick()

    table.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
</script>

<div class="wrapper">
  <div class="table" bind:this={table}>
    <div class="row head-row">
      <div class="cell index">#</div>
      <div class="cell name">Studente</div>
      <div class="cell class">Classe</div>
    </div>

    {#each visible as participant, i (participant.email)}
      <div class="row">
        <div class="cell index">{offset + i + 1}</div>
        <div class="cell name">{participant.surname} {participant.name}</div>
        <div class="cell class">{participant.class ?? ''}</div>
      </div>
    {/each}
  </div>

  {#if pageCount > 1}
    <nav class="pagination" aria-label="Pagine">
      <p class="range">
        <strong>{offset + 1}–{offset + visible.length}</strong> di {participants.length}
      </p>

      <div class="controls">
        <button onclick={() => goTo(page - 1)} disabled={page === 0} aria-label="Pagina precedente">‹</button>
        <span class="current">{page + 1} / {pageCount}</span>
        <button onclick={() => goTo(page + 1)} disabled={page === pageCount - 1} aria-label="Pagina successiva">›</button>
      </div>
    </nav>
  {/if}
</div>

<style>
  .wrapper {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }

  .table {
    display: flex;
    flex-direction: column;
    border-radius: 8px;
    overflow: hidden;
    /* Scroll anchoring would chase a row that just got replaced */
    overflow-anchor: none;
    scroll-margin-top: 20px;
  }

  .row {
    display: flex;
    gap: 20px;
    align-items: center;
    padding: 18px 20px;
    font-size: max(16px, 10px + 0.5vw);
  }

  .row:nth-child(odd) {
    background-color: var(--grey);
  }

  .cell {
    font-weight: normal;
  }

  .head-row .cell {
    font-weight: bold;
  }

  .index {
    width: 40px;
    color: #777;
    font-variant-numeric: tabular-nums;
  }

  .name {
    flex: 1;
  }

  .class {
    width: 80px;
    text-align: right;
  }

  /* A grey bar like the table rows, so it stands out from the page background */
  .pagination {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    padding: 8px 8px 8px 20px;
    border-radius: 8px;
    background-color: var(--grey);
  }

  .range {
    color: #999;
    font-size: 15px;
    font-weight: normal;
  }

  .range strong {
    color: var(--white);
    font-variant-numeric: tabular-nums;
  }

  .controls {
    display: flex;
    align-items: stretch;
    border-radius: 6px;
    background-color: var(--black);
    overflow: hidden;
  }

  .controls button {
    width: 44px;
    border: 0;
    background-color: transparent;
    color: var(--white);
    font-size: 20px;
    cursor: pointer;
  }

  .controls button:hover:not(:disabled) {
    background-color: #282828;
  }

  .controls button:disabled {
    color: #555;
    cursor: default;
  }

  .current {
    padding: 10px 14px;
    border-inline: 1px solid var(--grey);
    font-size: 14px;
    font-weight: normal;
    font-variant-numeric: tabular-nums;
  }

  @media (max-width: 600px) {
    .row {
      padding: 14px 15px;
      gap: 15px;
    }

    .index {
      width: 30px;
    }

    .class {
      width: 50px;
    }

    .pagination {
      padding-left: 15px;
    }
  }
</style>
