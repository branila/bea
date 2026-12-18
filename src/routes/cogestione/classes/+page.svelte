<script lang="ts">
  import { goto } from '$app/navigation'

  const { data } = $props()

  // Also the order the tracks are shown in
  const TRACK_NAMES: Record<string, string> = {
    I: 'Informatica',
    E: 'Elettronica',
    M: 'Meccanica',
    T: 'Tessile'
  }

  const YEARS = ['1', '2', '3', '4', '5']

  let query = $state('')

  const matches = $derived(data.classes.filter(name => name.includes(query.trim().toUpperCase())))

  // Class names are year, track and section (e.g. 3IA is the 3rd year of Informatica, section A)
  function groupByTrack(names: string[]): Map<string, Map<string, string[]>> {
    const tracks = new Map<string, Map<string, string[]>>()

    for (const name of names) {
      const track = TRACK_NAMES[name[1]] ?? name[1]
      const years = tracks.get(track) ?? new Map<string, string[]>()

      years.set(name[0], [...(years.get(name[0]) ?? []), name])
      tracks.set(track, years)
    }

    return tracks
  }

  // Computed on every class, not just the matches, so the tables keep their shape while searching
  const columns = Math.max(
    1,
    ...[...groupByTrack(data.classes).values()].flatMap(years => [...years.values()].map(names => names.length))
  )

  const trackOrder = Object.values(TRACK_NAMES)

  const tracks = $derived([...groupByTrack(matches)].sort(([a], [b]) => trackOrder.indexOf(a) - trackOrder.indexOf(b)))

  // Once the search leaves a single class there is nothing left to choose, so it opens right away
  $effect(() => {
    if (query.trim() && matches.length === 1) {
      goto(`/cogestione/classes/${matches[0]}`)
    }
  })

  function openFirstMatch(event: SubmitEvent) {
    event.preventDefault()

    if (matches.length > 0) {
      goto(`/cogestione/classes/${matches[0]}`)
    }
  }
</script>

<div class="container">
  <header>
    <h1>Classi</h1>

    <form onsubmit={openFirstMatch}>
      <input
        type="search"
        bind:value={query}
        placeholder="Cerca una classe"
        aria-label="Cerca una classe"
        autocapitalize="characters"
        autocomplete="off"
        spellcheck="false"
      >
    </form>
  </header>

  <div class="tracks">
    {#each tracks as [track, years] (track)}
      <section class="track">
        <h2>{track}</h2>

        <div class="grid" style:--columns={columns}>
          {#each YEARS as year (year)}
            <span class="year">{year}°</span>

            {#each { length: columns }, i}
              {@const name = years.get(year)?.[i]}

              {#if name}
                <a href="/cogestione/classes/{name}">{name}</a>
              {:else}
                <span></span>
              {/if}
            {/each}
          {/each}
        </div>
      </section>
    {:else}
      <p class="empty">Nessuna classe trovata</p>
    {/each}
  </div>
</div>

<style>
  .container {
    container-type: inline-size;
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

  .tracks {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }

  .track {
    border-radius: 12px;
    background-color: var(--grey);
    overflow: hidden;
  }

  h2 {
    padding: 18px 20px;
    border-bottom: 1px solid #2e2e2e;
    font-size: max(18px, 14px + 0.4vw);
  }

  .grid {
    display: grid;
    grid-template-columns: 40px repeat(var(--columns), 1fr);
  }

  .grid > * {
    display: grid;
    place-items: center;
    min-height: 50px;
    /* Draws the lines between cells, the ones past the grid's edges get clipped */
    box-shadow: 1px 0 0 #2e2e2e, 0 1px 0 #2e2e2e;
    font-size: 16px;
    font-weight: normal;
  }

  .year {
    color: #999;
  }

  .grid a {
    color: var(--white);
  }

  .grid a:hover {
    background-color: #282828;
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

    h2 {
      padding: 15px;
    }

    .grid {
      grid-template-columns: 30px repeat(var(--columns), 1fr);
    }

    .grid > * {
      min-height: 46px;
      font-size: 14px;
    }
  }

  /* Two tracks side by side as long as each table has room for its columns */
  @container (max-width: 600px) {
    .tracks {
      grid-template-columns: 1fr;
    }
  }
</style>
