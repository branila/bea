<script lang="ts">
  import TurnPicker from '$components/reusables/TurnPicker.svelte'
  import ParticipantsTable from '$components/cogestione/activities/activity/ParticipantsTable.svelte'
  import TeamCards from '$components/cogestione/activities/activity/TeamCards.svelte'
  import { formatDate, formatTime } from '$lib/utils/format'
  import hasRoles from '$lib/utils/has-roles'

  const { data } = $props()
  const { user, activity, turns, participants, teams } = data

  // Organizers see only their own activity, so they have no list to go back to
  const canBrowseActivities = hasRoles(user, 'amministratore', 'docente')

  const isTeam = activity.type === 'team'

  const teamCount = new Set(teams.map(t => t.team)).size
  const participantCount = new Set(participants.map(p => p.email)).size

  const teamOf = new Map(teams.map(t => [t.email, t.team]))

  let turnId = $state(turns[0].id)

  const turn = $derived(turns.find(t => t.id === turnId)!)
  const turnParticipants = $derived(participants.filter(p => p.turn === turnId))

  // Participants without a team (e.g. added by hand) are grouped apart so they still show up
  const turnTeams = $derived.by(() => {
    const groups = new Map<string, typeof participants>()

    for (const participant of turnParticipants) {
      const team = teamOf.get(participant.email) ?? 'Senza squadra'
      groups.set(team, [...(groups.get(team) ?? []), participant])
    }

    return [...groups]
      .map(([name, members]) => ({ name, members }))
      .sort((a, b) => a.name.localeCompare(b.name))
  })
</script>

<svelte:head>
  <title>Bea - {activity.name}</title>
</svelte:head>

<div class="container">
  <header>
    {#if canBrowseActivities}
      <a class="back" href="/cogestione/activities">← Attività</a>
    {/if}

    <h1>{activity.name}</h1>

    <p class="stats">
      {#if isTeam}
        <span class="stat"><strong>{teamCount}</strong> {teamCount === 1 ? 'squadra' : 'squadre'}</span>
      {/if}

      <span class="stat"><strong>{participantCount}</strong> {participantCount === 1 ? 'iscritto' : 'iscritti'}</span>
    </p>
  </header>

  <TurnPicker {turns} bind:turnId />

  <div class="summary">
    <h2>{formatDate(turn.day)} · {formatTime(turn.start)} - {formatTime(turn.end)}</h2>

    <p>
      {#if isTeam}
        {turnTeams.length} squadre · {turnParticipants.length} giocatori
      {:else}
        <!-- Registrations decrement the capacity, so it holds the seats still free -->
        {turnParticipants.length} iscritti · {turn.capacity} posti liberi
      {/if}
    </p>
  </div>

  {#if turnParticipants.length === 0}
    <p class="empty">Nessun iscritto a questo turno</p>
  {:else if isTeam}
    <TeamCards teams={turnTeams} />
  {:else}
    <!-- Remounting on turn change brings the pagination back to the first page -->
    {#key turnId}
      <ParticipantsTable participants={turnParticipants} />
    {/key}
  {/if}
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
    gap: 10px;
  }

  .back {
    align-self: flex-start;
    margin-bottom: 10px;
    color: #999;
    font-size: 15px;
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  .back:hover {
    color: var(--white);
  }

  h1 {
    font-size: max(30px, 18px + 1.25vw);
    color: var(--red);
    filter: brightness(1.4);
  }

  /* A quiet meta line under the title: white figures, grey labels, hairline dividers */
  .stats {
    display: flex;
    flex-wrap: wrap;
    row-gap: 6px;
  }

  .stat {
    color: #999;
    font-size: 15px;
    font-weight: normal;
  }

  .stat + .stat {
    margin-left: 14px;
    padding-left: 14px;
    border-left: 1px solid #333;
  }

  .stat strong {
    color: var(--white);
    font-variant-numeric: tabular-nums;
  }

  .summary {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 10px 20px;
  }

  h2 {
    font-size: 16px;
  }

  .summary p,
  .empty {
    color: #999;
    font-size: 15px;
    font-weight: normal;
  }
</style>
