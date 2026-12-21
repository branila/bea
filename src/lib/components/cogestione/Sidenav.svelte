<script lang='ts'>
  import type {User, Activity} from '$types'
  import hasRoles from '$lib/utils/has-roles'
  import slugify from '$lib/utils/slugify'
  import {page} from '$app/stores'
  import type {Component} from 'svelte'
  import {
    Braces,
    CalendarHeart,
    House,
    LogOut,
    School,
    Shapes,
    ShieldCheck,
    SquarePen,
    Ticket,
    Trophy,
    Users,
  } from '@lucide/svelte'

  let {
    user,
    organizerActivity,
    showLeaderboard,
  }: {
    user: User
    organizerActivity: Activity | undefined
    showLeaderboard: boolean
  } = $props()

  interface Route {
    name: string
    href: string
    icon: Component
    allowed: boolean
  }

  // A fixed order, filtered by role, so mixed roles (e.g. an admin who also organizes) still read in sequence:
  // the student's own pages, then classes and activities, each list followed by the single one the user is in charge of
  const routes: Route[] = [
    {
      name: 'Home',
      href: '/cogestione',
      icon: House,
      allowed: !!user,
    },
    {
      name: 'Iscrizione',
      href: '/cogestione/registration',
      icon: SquarePen,
      allowed: !hasRoles(user, 'docente'),
    },
    {
      name: 'Ticket',
      href: '/cogestione/ticket',
      icon: Ticket,
      allowed: !hasRoles(user, 'docente'),
    },

    // Classes: the list for teachers and admins, then the representative's own class
    {
      name: 'Classi',
      href: '/cogestione/classes',
      icon: School,
      allowed: hasRoles(user, 'amministratore', 'docente'),
    },
    {
      name: `Classe ${user.class}`,
      href: `/cogestione/classes/${user.class}`,
      icon: Users,
      // An admin may have no class (e.g. staff accounts), and "Classe null" would lead nowhere
      allowed: !!user.class && hasRoles(user, 'rappresentante', 'amministratore'),
    },

    // Activities: the list for teachers and admins, then the one the organizer runs
    {
      name: 'Attività',
      href: '/cogestione/activities',
      icon: Shapes,
      allowed: hasRoles(user, 'amministratore', 'docente'),
    },
    {
      name: organizerActivity?.name || '',
      href: `/cogestione/activities/${slugify(organizerActivity?.name ?? '')}`,
      icon: CalendarHeart,
      allowed: !!organizerActivity && hasRoles(user, 'organizzatore'),
    },

    {
      name: 'Sicurezza',
      href: '/security',
      icon: ShieldCheck,
      allowed: hasRoles(user, 'sicurezza', 'organizzatore', 'amministratore', 'docente'),
    },
    {
      name: 'Classifica',
      href: '/security/leaderboard',
      icon: Trophy,
      // Decided by the layout: always for security and admins, for teachers and organizers only once they have scanned
      allowed: showLeaderboard,
    },

    // Administration, last since only admins see it
    {
      name: 'Admin',
      href: '/cogestione/admin',
      icon: Braces,
      allowed: hasRoles(user, 'amministratore'),
    },
  ]



  async function logout() {
    const response = await fetch('/api/logout', {
      method: 'POST',
      credentials: 'include'
    })

    if (response.ok) {
      window.location.href = '/login'
    }
  }
</script>

{#snippet route(name: string, href: string, Icon: Component)}
  <a {href} class="route" class:active={$page.url.pathname === href}>
    <span class="icon"><Icon size={24} strokeWidth={1} aria-hidden="true" /></span>
    <div class="name">{name}</div>
  </a>
{/snippet}

<aside>
  <div class="top">
    <a href="/cogestione" class="title">Cogestione</a>

    <div class="routes">
      {#each routes as { name, href, icon, allowed }}
        {#if allowed}
          {@render route(name, href, icon)}
        {/if}
      {/each}
    </div>
  </div>

  <button onclick={logout} class="route logout">
    <span class="icon"><LogOut size={24} strokeWidth={1} aria-hidden="true" /></span>
    <div class="name">Logout</div>
  </button>
</aside>

<style>
  aside {
    background-color: var(--grey);
    width: max(200px, 100px + 10vw);
    padding: 30px;
    border-radius: 15px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 30px;
  }

  .top {
    display: flex;
    flex-direction: column;
    gap: 30px;
  }

  .title {
    font-size: max(20px, 12px + 1.25vw);
  }

  .routes {
    display: flex;
    flex-direction: column;
    gap: 30px;
  }

  .route {
    display: flex;
    align-items: center;
    gap: 15px;
    font-size: max(12px, 6px + 1vw);
    color: var(--white);
  }

  .logout {
    background-color: transparent;
    border: 0;
    cursor: pointer;
  }

  .name {
    font-weight: normal;
    font-size: max(15px, 10px + 0.5vw);
  }

  /* Lucide icons draw with currentColor, so they follow the text colour of the link.
     Size and stroke are props: with Svelte < 5.16 Lucide's class array is joined with commas, so a class can't target the svg */
  .icon {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: max(24px, 14px + 0.75vw);
    height: 24px;
  }

  .route:hover,
  .route.active {
    color: var(--red);
    filter: brightness(1.4);
  }

  @media (max-width: 600px) {
    aside {
      padding: 20px 14px;
      width: auto;
      gap: 20px;
    }

    .top {
      gap: 20px;
    }

    .name,
    .title {
      display: none;
    }
  }
</style>
