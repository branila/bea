<script lang="ts">
  import hasRoles from '$lib/utils/has-roles'
  import TurnPicker from '$components/reusables/TurnPicker.svelte'
  import { formatDate } from '$lib/utils/format'

  const { data } = $props()
  const { user, students, registrations, slots } = data

  // Class representatives see only their own class, so they have no list to go back to
  const canBrowseClasses = hasRoles(user, 'amministratore', 'docente')

  const registeredCount = new Set(registrations.map(r => r.userEmail)).size

  let slotId = $state(slots[0].id)

  const slot = $derived(slots.find(s => s.id === slotId)!)

  const singleDay = new Set(slots.map(s => s.day)).size === 1

  // The turn each student is registered to during the selected slot
  const locations = $derived(new Map(
    registrations
      .filter(r => r.day === slot.day && r.startTime <= slot.start && r.endTime >= slot.end)
      .map(r => [r.userEmail, r])
  ))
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
    {#if singleDay}
      <h2>{formatDate(slot.day)}</h2>
    {/if}

    <!-- Slots carry the id, day, start and end that TurnPicker reads from turns -->
    <TurnPicker turns={slots} bind:turnId={slotId} />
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
    .stat-value {
      font-size: 20px;
    }

    .row {
      padding: 14px 15px;
      gap: 15px;
    }
  }
</style>
