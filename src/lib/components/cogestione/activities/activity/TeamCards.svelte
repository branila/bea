<script lang="ts">
  // One table per team with its members, for the turns of a tournament
  import type { User } from '$types'

  const { teams }: {
    teams: { name: string, members: Pick<User, 'email' | 'name' | 'surname' | 'class'>[] }[]
  } = $props()
</script>

<div class="teams">
  {#each teams as team (team.name)}
    <section class="table">
      <div class="row head-row">
        <h3>{team.name}</h3>
        <span class="count">{team.members.length} {team.members.length === 1 ? 'membro' : 'membri'}</span>
      </div>

      {#each team.members as member, i (member.email)}
        <div class="row">
          <div class="cell index">{i + 1}</div>
          <div class="cell name">{member.surname} {member.name}</div>
          <div class="cell class">{member.class ?? ''}</div>
        </div>
      {/each}
    </section>
  {/each}
</div>

<style>
  .teams {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr));
    align-items: start;
    gap: 25px 20px;
  }

  /* Same striped look as the other tables in /cogestione, framed so the blank rows keep the table's shape */
  .table {
    display: flex;
    flex-direction: column;
    border: 1px solid var(--grey);
    border-radius: 8px;
    overflow: hidden;
  }

  .row {
    display: flex;
    gap: 20px;
    align-items: center;
    padding: 16px 20px;
    font-size: 16px;
  }

  .row:nth-child(odd) {
    background-color: var(--grey);
  }

  .head-row {
    justify-content: space-between;
    padding-block: 18px;
  }

  h3 {
    font-size: max(17px, 13px + 0.4vw);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .count {
    flex-shrink: 0;
    color: #999;
    font-size: 14px;
    font-weight: normal;
  }

  /* The global reset makes every element bold */
  .cell {
    font-weight: normal;
  }

  .index {
    width: 24px;
    color: #777;
  }

  .name {
    flex: 1;
  }

  .class {
    color: #999;
    text-align: right;
  }

  @media (max-width: 600px) {
    .row {
      padding: 14px 15px;
      gap: 15px;
      font-size: 15px;
    }

    .head-row {
      padding-block: 16px;
    }
  }
</style>
