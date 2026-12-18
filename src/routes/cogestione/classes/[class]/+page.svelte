<script lang="ts">
  import { onMount } from 'svelte'
  import hasRoles from '$lib/utils/has-roles'

  const { data } = $props()
  const { user, students, registrations, eventDays } = data

  // Class representatives see only their own class, so they have no list to go back to
  const canBrowseClasses = hasRoles(user, 'amministratore', 'docente')

  const registeredCount = new Set(registrations.map(r => r.userEmail)).size

  let dayIndex = $state(0)
  let slotIndex = $state(0)

  const day = $derived(eventDays[dayIndex])
  const slot = $derived(day.slots[slotIndex])

  // The turn each student is registered to during the selected slot
  const locations = $derived(new Map(
    registrations
      .filter(r => r.day === day.date && r.startTime <= slot.start && r.endTime >= slot.end)
      .map(r => [r.userEmail, r])
  ))

  // Server and browser clocks can differ, so the current slot is picked only in the browser
  onMount(() => {
    const now = new Date()
    const today = now.toLocaleDateString('sv') // The Swedish locale formats dates as YYYY-MM-DD
    const time = now.toTimeString().slice(0, 8)

    const todayIndex = eventDays.findIndex(d => d.date === today)

    if (todayIndex !== -1) {
      dayIndex = todayIndex
      slotIndex = Math.max(0, eventDays[todayIndex].slots.findIndex(s => s.start <= time && time < s.end))
    }
  })

  function selectDay(index: number) {
    dayIndex = index
    slotIndex = 0
  }

  function formatDate(date: string): string {
    return new Date(date).toLocaleDateString('it-IT', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    })
  }

  // Database times come as HH:MM:SS
  function formatTime(time: string): string {
    return time.slice(0, 5)
  }
</script>

<div class="container">
  <header>
    {#if canBrowseClasses}
      <a class="back" href="/cogestione/classes">← Classi</a>
    {/if}

    <div class="title">
      <h1>Classe {students[0].class}</h1>

      <p class="stat">
        <span class="stat-label">Iscritti</span>
        <span class="stat-value">{registeredCount} / {students.length}</span>
      </p>
    </div>
  </header>

  <div class="filters">
    {#if eventDays.length > 1}
      <div class="options">
        {#each eventDays as eventDay, i (eventDay.date)}
          <button class:active={i === dayIndex} aria-pressed={i === dayIndex} onclick={() => selectDay(i)}>
            {formatDate(eventDay.date)}
          </button>
        {/each}
      </div>
    {:else}
      <h2>{formatDate(day.date)}</h2>
    {/if}

    <div class="options">
      {#each day.slots as daySlot, i (daySlot.start)}
        <button class:active={i === slotIndex} aria-pressed={i === slotIndex} onclick={() => slotIndex = i}>
          {formatTime(daySlot.start)} - {formatTime(daySlot.end)}
        </button>
      {/each}
    </div>
  </div>

  <div class="table">
    <div class="row head-row">
      <div class="cell">Studente</div>
      <div class="cell">Attività</div>
    </div>

    {#each students as student (student.email)}
      {@const registration = locations.get(student.email)}

      <div class="row">
        <div class="cell">{student.surname} {student.name}</div>

        <div class="cell">
          {#if registration}
            {registration.activityName}
          {:else}
            <span class="missing">Non iscritto</span>
          {/if}
        </div>
      </div>
    {/each}
  </div>
</div>

<style>
  .container {
    display: flex;
    flex-direction: column;
    gap: 25px;
  }

  header {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .back {
    align-self: flex-start;
    color: #999;
    font-size: 15px;
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  .title {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 10px 20px;
  }

  .stat {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 6px;
  }

  .stat-label {
    color: #999;
    font-size: 12px;
    letter-spacing: 1.5px;
  }

  .stat-value {
    font-size: 24px;
  }

  .back:hover {
    color: var(--white);
  }

  h1 {
    font-size: max(30px, 18px + 1.25vw);
    color: var(--red);
    filter: brightness(1.4);
  }

  h2 {
    font-size: 16px;
  }

  .filters {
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

  .options button {
    padding: 14px 8px;
    border: 0;
    background-color: transparent;
    color: var(--white);
    font-size: 15px;
    cursor: pointer;
  }

  .options button + button {
    border-left: 1px solid #2e2e2e;
  }

  .options button:hover {
    background-color: #282828;
  }

  .options button.active {
    background-color: var(--white);
    color: var(--black);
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
    font-size: max(16px, 10px + 0.5vw);
  }

  .row:nth-child(odd) {
    background-color: var(--grey);
  }

  .cell {
    width: 50%;
    font-weight: normal;
  }

  .head-row .cell {
    font-weight: bold;
  }

  /* The global reset makes every element bold, so the span doesn't inherit the cell's weight */
  .missing {
    color: #777;
    font-weight: normal;
  }

  @media (max-width: 600px) {
    .options button {
      padding: 12px 4px;
      font-size: 13px;
    }

    .stat-value {
      font-size: 20px;
    }

    .row {
      padding: 14px 15px;
      gap: 15px;
    }
  }
</style>
