import type { PageServerLoad } from './$types'
import { db } from '$db'
import { eventDays, scans, users } from '$schema'
import { asc, count, desc, eq, sql } from 'drizzle-orm'
import { error } from '@sveltejs/kit'
import hasRoles from '$lib/utils/has-roles'
import { Avatar, Style } from '@dicebear/core'
import planets from '@dicebear/styles/planets.json'

// Built once: the style definition is static
const planetsStyle = new Style(planets)

// The same name always gives the same planet, so everyone keeps their avatar between reloads and editions
function avatar(name: string, surname: string) {
  return new Avatar(planetsStyle, { seed: `${name} ${surname}`, borderRadius: 50 }).toDataUri()
}

export const load: PageServerLoad = async ({ locals }) => {
  // Checked here too, so the page stays closed even if the authorization hook ever lets a request through
  if (!locals.user || !hasRoles(locals.user, 'sicurezza', 'organizzatore', 'amministratore', 'docente')) {
    error(403, 'Accesso riservato alla sicurezza')
  }

  const today = new Date().toISOString().split('T')[0]

  const total = count(scans.ticket)

  // Every security member, even those who haven't scanned yet, so nobody is left off the board,
  // plus the admins, teachers and organizers who scanned at least one ticket.
  // Ties are broken alphabetically to keep the order stable between reloads
  const membersQuery = db
    .select({
      email: users.email,
      name: users.name,
      surname: users.surname,
      isTeacher: sql<boolean>`'docente' = ANY(${users.roles})`,
      total,
      today: sql<number>`count(${scans.ticket}) filter (where ${scans.date} = ${today})`.mapWith(Number),
    })
    .from(users)
    .leftJoin(scans, eq(scans.authenticator, users.email))
    .where(sql`${users.roles} && ARRAY['sicurezza', 'organizzatore', 'amministratore', 'docente']::roles[]`)
    .groupBy(users.email)
    .having(sql`'sicurezza' = ANY(${users.roles}) OR ${total} > 0`)
    .orderBy(desc(total), asc(users.surname), asc(users.name))

  const [members, [{ days }]] = await Promise.all([
    membersQuery,
    db.select({ days: count() }).from(eventDays),
  ])

  // Standard competition ranking (1, 1, 3): members with the same score share a position
  // Emails stay on the server: the page only needs to know which row is the viewer's
  // Teachers go by surname alone, the way students address them
  const leaderboard = members.map(({ email, isTeacher, ...member }) => ({
    ...member,
    name: isTeacher ? `Professor ${member.surname}` : member.name,
    surname: isTeacher ? '' : member.surname,
    avatar: avatar(member.name, member.surname),
    rank: members.findIndex(m => m.total === member.total) + 1,
    isMe: email === locals.user!.email,
  }))

  return {
    leaderboard,
    // With a single event day "today" and "total" are the same number, so the page only splits them when there are more
    multiDay: days > 1,
    totalScans: members.reduce((sum, m) => sum + m.total, 0),
    todayScans: members.reduce((sum, m) => sum + m.today, 0),
  }
}
