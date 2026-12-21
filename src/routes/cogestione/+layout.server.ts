import type { LayoutServerLoad } from './$types'
import { db } from '$db'
import { activities, eventDays, organizers, registrations, scans, tournaments, turns, users } from '$schema'
import { eq, gt } from 'drizzle-orm'
import type { Activity } from '$types'
import { isRegistered } from '$lib/utils/is-registered'
import hasRoles from '$lib/utils/has-roles'

export const load: LayoutServerLoad = async ({ locals }) => {
  const user = locals.user!

  const eventDaysList = await db
    .select()
    .from(eventDays)

  // The turns of the activities that already registered users have signed up for
  const userRegistrations = await db
    .select({
      turn: registrations.turn,
      activity: turns.activity,
      day: turns.day,
      start: turns.start,
      end: turns.end
    })
    .from(registrations)
    .innerJoin(turns, eq(turns.id, registrations.turn))
    .where(eq(registrations.user, user.email))

  // Retrieves activity turns including the type of activity (individual or team)
  // and, if it is a tournament, the minimum and maximum number of participants
  const activitiesTurns = await db
    .select({
      id: turns.id,
      day: turns.day,
      activity: turns.activity,
      start: turns.start,
      end: turns.end,
      capacity: turns.capacity,
      type: activities.type,
      minTeamMembers: tournaments.minTeamMembers,
      maxTeamMembers: tournaments.maxTeamMembers,
    })
    .from(turns)
    .innerJoin(activities, eq(turns.activity, activities.name))
    .leftJoin(tournaments, eq(turns.activity, tournaments.activity))
    .orderBy(turns.start, turns.day)

  // Activity organized by the user (if they are an organizer)
  let organizerActivity: Activity | undefined

  if (user.roles.includes('organizzatore')) {
    organizerActivity = await db
      .select()
      .from(activities)
      .innerJoin(organizers, eq(organizers.activity, activities.name))
      .where(eq(organizers.user, user.email))
      .then(rows => rows[0]?.activities)
  }

  // Teachers and organizers can always open the security leaderboard, but it only joins their sidenav once
  // they're on it, that is after their first scan. Security members and admins always have the link, so they skip the query
  let showLeaderboard = hasRoles(user, 'sicurezza', 'amministratore')

  if (!showLeaderboard && hasRoles(user, 'docente', 'organizzatore')) {
    const firstScan = await db
      .select({ ticket: scans.ticket })
      .from(scans)
      .where(eq(scans.authenticator, user.email))
      .limit(1)

    showLeaderboard = firstScan.length > 0
  }

  return {
    user,
    organizerActivity,
    showLeaderboard,
    userRegistrations,
    activitiesTurns,
    eventDays: eventDaysList,
    isRegistered: isRegistered(userRegistrations, activitiesTurns, eventDaysList)
  }
}
