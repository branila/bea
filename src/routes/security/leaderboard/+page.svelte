<script lang="ts">
  import { onMount } from 'svelte'
  import { ChevronsUp, Crown, Equal, Flame, ScanLine } from '@lucide/svelte'
  import Card from '$components/cogestione/home/Card.svelte'
  import type { PageData } from './$types'

  const { data }: { data: PageData } = $props()

  type Member = PageData['leaderboard'][number]

  const leaderboard = $derived(data.leaderboard)
  const others = $derived(leaderboard.slice(3))
  const leaderTotal = $derived(leaderboard[0]?.total ?? 0)

  // The podium reads 2nd, 1st, 3rd from left to right; a missing spot stays as an empty step
  const podium = $derived([
    { member: leaderboard[1] as Member | undefined, place: 2 },
    { member: leaderboard[0] as Member | undefined, place: 1 },
    { member: leaderboard[2] as Member | undefined, place: 3 },
  ])

  // "Samantha", "Samantha e Simone", "Samantha e altri 2"
  function names(members: Member[]) {
    if (members.length === 1) return members[0].name
    if (members.length === 2) return `${members[0].name} e ${members[1].name}`
    return `${members[0].name} e altri ${members.length - 1}`
  }

  // Where the viewer stands: alone in front, level with someone, or how far behind the next one up
  const standing = $derived.by(() => {
    const me = leaderboard.find(m => m.isMe)

    if (!me || leaderTotal === 0) return undefined

    const tied = leaderboard.filter(m => m.total === me.total && !m.isMe)

    if (tied.length > 0) return { kind: 'tie', text: `Pari merito con ${names(tied)}` } as const
    if (me.rank === 1) return { kind: 'lead', text: 'Sei in testa' } as const

    const above = leaderboard.filter(m => m.total > me.total)
    const target = above.at(-1)!.total

    return {
      kind: 'behind',
      text: `-${target - me.total} da ${names(above.filter(m => m.total === target))}`,
    } as const
  })

  const taglines = [
    'Ogni ticket conta',
    'I ticket non si scansionano da soli',
    'Scan, scan, scan',
    'Sei abbastanza competitivo?'
  ]

  let tagline = $state('.')

  onMount(() => {
    tagline = taglines[Math.floor(Math.random() * taglines.length)]
  })

</script>

<svelte:head>
  <title>Bea - Classifica sicurezza 🏆</title>
</svelte:head>

<div class="page">
  <header>
    <div class="titles">
      <h1>Classifica</h1>
      <h2>{tagline}</h2>
      <p class="about">Un ticket, un punto: vince chi ne scansiona di più.</p>
    </div>

    <div class="chips">
      <span class="chip">
        <ScanLine size={16} strokeWidth={1.5} aria-hidden="true" />
        {data.totalScans} scan{data.multiDay ? ' totali' : ''}
      </span>
      {#if data.multiDay}
        <span class="chip hot">
          <Flame size={16} strokeWidth={1.5} aria-hidden="true" />
          {data.todayScans} oggi
        </span>
      {/if}
      {#if standing}
        <span class="chip standing {standing.kind}">
          {#if standing.kind === 'lead'}
            <Crown size={16} strokeWidth={1.5} aria-hidden="true" />
          {:else if standing.kind === 'tie'}
            <Equal size={16} strokeWidth={1.5} aria-hidden="true" />
          {:else}
            <ChevronsUp size={16} strokeWidth={1.5} aria-hidden="true" />
          {/if}
          {standing.text}
        </span>
      {/if}
    </div>
  </header>

  {#if leaderboard.length === 0}
    <div class="empty">Nessun membro della sicurezza, per ora.</div>
  {:else}
    <section class="podium" aria-label="Podio">
      {#each podium as { member, place } (place)}
        <div class="spot place-{place}" class:vacant={!member} style:--medal="var(--medal-{member?.rank ?? place})">
          {#if member}
            <div class="contender" class:me={member.isMe}>
              {#if place === 1}
                <span class="crown"><Crown size={34} strokeWidth={1.5} aria-hidden="true" /></span>
              {/if}

              <img class="avatar" src={member.avatar} alt="" />

              <div class="who">
                <span class="name">{member.name}</span>
                {#if member.surname}<span class="surname">{member.surname}</span>{/if}
                {#if member.isMe}<span class="you">Tu</span>{/if}
              </div>

              <div class="score">
                <span class="number">{member.total}</span>
                <span class="unit">scan</span>
              </div>

              {#if data.multiDay && member.today > 0}
                <span class="today"><Flame size={12} strokeWidth={2} aria-hidden="true" />+{member.today} oggi</span>
              {/if}
            </div>
          {/if}

          <div class="step">
            <span class="rank">{member?.rank ?? place}</span>
          </div>
        </div>
      {/each}
    </section>

    {#if others.length > 0}
      <ol class="list">
        {#each others as member, i}
          <li class="row" class:me={member.isMe} style:--i={i}>
            <span class="position">#{member.rank}</span>

            <img class="avatar small" src={member.avatar} alt="" />

            <div class="details">
              <div class="line">
                <span class="full-name">{member.name}{member.surname ? ` ${member.surname}` : ''}</span>
                {#if member.isMe}<span class="you">Tu</span>{/if}
                {#if data.multiDay && member.today > 0}
                  <span class="today"><Flame size={12} strokeWidth={2} aria-hidden="true" />+{member.today}</span>
                {/if}
              </div>

              <div class="bar" aria-hidden="true">
                <div class="fill" style:--ratio={leaderTotal ? member.total / leaderTotal : 0}></div>
              </div>
            </div>

            <div class="score">
              <span class="number">{member.total}</span>
              <span class="unit">scan</span>
            </div>
          </li>
        {/each}
      </ol>
    {/if}
  {/if}

  <div class="cta">
    <Card
      title="Si torna in campo"
      description="La classifica non si scala da sola: ogni ticket è un punto in più."
      href="/security"
      buttonText="Vai allo scanner"
    />
  </div>
</div>

<style>
  .page {
    --medal-1: var(--yellow);
    --medal-2: #c9ced6;
    --medal-3: #cd7f32;

    display: flex;
    flex-direction: column;
    gap: 40px;
    padding-top: 30px;
    min-height: calc(100svh - 200px);
    max-width: 900px;
    margin-inline: auto;
  }

  /* Header */

  header {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .titles {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  h1 {
    font-size: max(36px, 20px + 2vw);
    color: var(--red);
    filter: brightness(1.4);
  }

  h2 {
    font-size: max(16px, 10px + 0.75vw);
    font-weight: normal;
    opacity: 0.6;
  }

  .about {
    font-size: max(12px, 10px + 0.15vw);
    font-weight: normal;
    opacity: 0.4;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: var(--grey);
    border-radius: 999px;
    padding: 10px 16px;
    font-size: max(12px, 10px + 0.15vw);
    font-weight: normal;
  }

  .chip.hot {
    color: #ff8a3d;
  }

  /* The viewer's own position, tinted like their highlighted row */
  .chip.standing {
    background: color-mix(in srgb, var(--red) 22%, var(--grey));
  }

  .chip.standing.lead {
    color: var(--yellow);
    background: color-mix(in srgb, var(--yellow) 14%, var(--grey));
  }

  /* Podium */

  .podium {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    align-items: end;
    gap: 14px;
  }

  .spot {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    min-width: 0;
  }

  .contender {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    text-align: center;
    min-width: 0;
    width: 100%;
    animation: pop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
    animation-delay: var(--delay);
  }

  .crown {
    color: var(--yellow);
    display: grid;
    margin-bottom: -6px;
    animation: bob 2.4s ease-in-out infinite;
    filter: drop-shadow(0 0 12px rgb(235 214 47 / 0.5));
  }

  .avatar {
    display: block;
    flex-shrink: 0;
    width: max(64px, 44px + 2vw);
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--grey);
    border: 3px solid var(--medal);
    box-shadow: 0 0 0 5px rgb(255 255 255 / 0.04), 0 0 24px color-mix(in srgb, var(--medal) 35%, transparent);
  }

  .place-1 .avatar {
    width: max(84px, 56px + 3vw);
  }

  .who {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    max-width: 100%;
  }

  .name,
  .surname {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .name {
    font-size: max(14px, 10px + 0.5vw);
  }

  .surname {
    font-size: max(11px, 9px + 0.2vw);
    font-weight: normal;
    opacity: 0.6;
  }

  .score {
    display: flex;
    align-items: baseline;
    gap: 6px;
  }

  .score .number {
    font-size: max(24px, 16px + 1vw);
    color: var(--medal, var(--white));
  }

  .score .unit {
    font-size: 11px;
    font-weight: normal;
    opacity: 0.5;
  }

  .you {
    display: inline-block;
    background: var(--red);
    color: var(--white);
    border-radius: 999px;
    padding: 4px 8px;
    font-size: 10px;
  }

  .today {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: #ff8a3d;
    font-size: 11px;
    font-weight: normal;
  }

  .step {
    position: relative;
    width: 100%;
    height: var(--height);
    display: flex;
    justify-content: center;
    padding-top: 18px;
    border-radius: 15px 15px 0 0;
    background: linear-gradient(180deg, color-mix(in srgb, var(--medal) 22%, var(--grey)) 0%, var(--grey) 70%);
    border-top: 4px solid var(--medal);
    overflow: hidden;
    transform-origin: bottom;
    animation: rise 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
    animation-delay: calc(var(--delay) - 0.35s);
  }

  /* A shine that sweeps across each step once it has risen */
  .step::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(110deg, transparent 30%, rgb(255 255 255 / 0.12) 50%, transparent 70%);
    transform: translateX(-100%);
    animation: shine 1.2s ease-out both;
    animation-delay: calc(var(--delay) + 0.2s);
  }

  .rank {
    font-size: max(48px, 30px + 2.5vw);
    color: var(--medal);
    opacity: 0.9;
  }

  .place-1 { --height: max(190px, 140px + 5vw); --delay: 1.05s; }
  .place-2 { --height: max(140px, 100px + 4vw); --delay: 0.75s; }
  .place-3 { --height: max(105px, 70px + 3vw);  --delay: 0.45s; }

  .vacant .step {
    background: transparent;
    border: 2px dashed rgb(255 255 255 / 0.12);
    border-bottom: 0;
  }

  .vacant .rank {
    opacity: 0.2;
  }

  .contender.me .avatar {
    outline: 2px solid var(--red);
    outline-offset: 6px;
  }

  /* List */

  .list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 18px;
    background: var(--grey);
    border-radius: 15px;
    padding: 16px 22px;
    border: 2px solid transparent;
    transition: transform 0.15s ease;
    animation: slide 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
    animation-delay: calc(1.3s + var(--i) * 0.06s);
  }

  .row:hover {
    transform: translateX(6px);
  }

  .row.me {
    border-color: var(--red);
    background: color-mix(in srgb, var(--red) 12%, var(--grey));
  }

  .position {
    min-width: 3ch;
    font-size: max(18px, 12px + 0.6vw);
    opacity: 0.4;
  }

  .avatar.small {
    width: 44px;
    border-width: 2px;
    border-color: rgb(255 255 255 / 0.15);
    box-shadow: none;
    background: var(--black);
  }

  .details {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .line {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .full-name {
    font-size: max(14px, 10px + 0.35vw);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .bar {
    height: 6px;
    border-radius: 999px;
    background: rgb(255 255 255 / 0.06);
    overflow: hidden;
  }

  .fill {
    height: 100%;
    width: calc(var(--ratio) * 100%);
    border-radius: inherit;
    background: var(--red);
    filter: brightness(1.4);
    transform-origin: left;
    animation: fill 0.9s cubic-bezier(0.22, 1, 0.36, 1) both;
    animation-delay: calc(1.45s + var(--i) * 0.06s);
  }

  .row .score .number {
    color: var(--white);
  }

  .empty {
    background: var(--grey);
    border-radius: 15px;
    padding: 30px;
    font-weight: normal;
    opacity: 0.6;
  }

  /* Pushed to the bottom of the page, after the list has finished coming in */
  .cta {
    margin-top: auto;
    display: flex;
    flex-direction: column;
    animation: slide 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
    animation-delay: 1.5s;
  }

  /* Animations */

  @keyframes rise {
    from { transform: scaleY(0); }
    to   { transform: scaleY(1); }
  }

  @keyframes pop {
    from { opacity: 0; transform: translateY(20px) scale(0.6); }
    to   { opacity: 1; transform: none; }
  }

  @keyframes bob {
    0%, 100% { transform: translateY(0) rotate(-6deg); }
    50%      { transform: translateY(-6px) rotate(6deg); }
  }

  @keyframes shine {
    to { transform: translateX(100%); }
  }

  @keyframes slide {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: none; }
  }

  @keyframes fill {
    from { transform: scaleX(0); }
    to   { transform: scaleX(1); }
  }

  @media (prefers-reduced-motion: reduce) {
    .page * {
      animation: none !important;
      transition: none !important;
    }
  }

  @media (max-width: 600px) {
    .page {
      min-height: calc(100svh - 140px);
      padding-top: 15px;
      gap: 28px;
    }

    .podium {
      gap: 8px;
    }

    .step {
      padding-top: 12px;
    }

    .row {
      gap: 12px;
      padding: 14px;
    }

    .avatar.small {
      display: none;
    }
  }
</style>
