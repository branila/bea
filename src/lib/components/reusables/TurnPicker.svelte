<script lang="ts">
  // Day and turn selector that starts on the turn in progress
  import { onMount } from 'svelte'
  import type { Turn } from '$types'
  import { formatDate, formatTime } from '$lib/utils/format'

  let { turns, turnId = $bindable() }: {
    turns: Pick<Turn, 'id' | 'day' | 'start' | 'end'>[]
    turnId: number
  } = $props()

  const days = [...new Set(turns.map(t => t.day))]

  const selected = $derived(turns.find(t => t.id === turnId)!)
  const dayTurns = $derived(turns.filter(t => t.day === selected.day))

  function selectDay(day: string) {
    turnId = turns.find(t => t.day === day)!.id
  }

  // Server and browser clocks can differ, so the current turn is picked only in the browser
  onMount(() => {
    const now = new Date()
    const today = now.toLocaleDateString('sv') // The Swedish locale formats dates as YYYY-MM-DD
    const time = now.toTimeString().slice(0, 8)

    const todayTurns = turns.filter(t => t.day === today)
    const current = todayTurns.find(t => t.start <= time && time < t.end) ?? todayTurns[0]

    if (current) {
      turnId = current.id
    }
  })
</script>

{#if days.length > 1 || dayTurns.length > 1}
  <div class="picker">
    {#if days.length > 1}
      <div class="options">
        {#each days as day (day)}
          <button class:active={day === selected.day} aria-pressed={day === selected.day} onclick={() => selectDay(day)}>
            {formatDate(day)}
          </button>
        {/each}
      </div>
    {/if}

    {#if dayTurns.length > 1}
      <div class="options">
        {#each dayTurns as turn (turn.id)}
          <button class:active={turn.id === turnId} aria-pressed={turn.id === turnId} onclick={() => turnId = turn.id}>
            {formatTime(turn.start)} - {formatTime(turn.end)}
          </button>
        {/each}
      </div>
    {/if}
  </div>
{/if}

<style>
  .picker {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  /* A segmented control: equal columns keep every option on a single row, even on narrow screens */
  .options {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    border-radius: 8px;
    background-color: var(--grey);
    overflow: hidden;
  }

  button {
    padding: 14px 8px;
    border: 0;
    background-color: transparent;
    color: var(--white);
    font-size: 15px;
    cursor: pointer;
  }

  button + button {
    border-left: 1px solid #2e2e2e;
  }

  button:hover {
    background-color: #282828;
  }

  button.active {
    background-color: var(--white);
    color: var(--black);
  }

  @media (max-width: 600px) {
    button {
      padding: 12px 4px;
      font-size: 13px;
    }
  }
</style>
