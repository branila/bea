import { db } from '$db'
import { activities, registrations, teamMembers, teams, turns, users } from '$schema'
import { error } from '@sveltejs/kit'
import type { PageServerLoad } from './$types'
import hasRoles from '$lib/utils/has-roles'
import { and, eq, inArray } from 'drizzle-orm'
import { notExternalAdmin } from '$db/filters'
import slugify from '$lib/utils/slugify'

export const load: PageServerLoad = async ({ locals, params, parent }) => {
  const user = locals.user!

  const [activitiesQueryError, activitiesList] = await goCatch(db.select().from(activities))
  if (activitiesQueryError) {
    error(500, 'Errore nel caricamento delle attività')
  }

  const activity = activitiesList.find(a => slugify(a.name) === params.activity.toLowerCase())
  if (!activity) {
    error(404, 'Attività non trovata')
  }

  const { organizerActivity } = await parent()

  // Organizers only see the activity they organize, admins and teachers see them all
  if (!hasRoles(user, 'amministratore', 'docente') && organizerActivity?.name !== activity.name) {
    error(403, 'Non hai accesso ai dati di questa attività')
  }

  const [turnsQueryError, activityTurns] = await goCatch(
    db.select()
      .from(turns)
      .where(eq(turns.activity, activity.name))
      .orderBy(turns.day, turns.start)
  )

  if (turnsQueryError) {
    error(500, 'Errore nel caricamento dei turni')
  }

  if (activityTurns.length === 0) {
    error(404, 'Questa attività non ha ancora turni configurati')
  }


  const [participantsQueryError, participants] = await goCatch(
    db.select({
      turn: registrations.turn,
      email: users.email,
      name: users.name,
      surname: users.surname,
      class: users.class
    })
      .from(registrations)
      .innerJoin(users, eq(registrations.user, users.email))
      // External admins register only to test the platform
      .where(and(
        inArray(registrations.turn, activityTurns.map(t => t.id)),
        notExternalAdmin
      ))
      .orderBy(users.surname, users.name)
  )

  if (participantsQueryError) {
    error(500, 'Errore nel caricamento degli iscritti')
  }

  let teamsList: { team: string, email: string }[] = []

  if (activity.type === 'team') {
    const [teamsQueryError, teamsRows] = await goCatch(
      db.select({ team: teams.name, email: teamMembers.user})
        .from(teams)
        .innerJoin(teamMembers, eq(teamMembers.team, teams.name))
        .where(eq(teams.tournament, activity.name))
        .orderBy(teams.name)
    )

    if (teamsQueryError) {
      error(500, 'Errore nel caricamento delle squadre')
    }

    teamsList = teamsRows
  }

  return {
    activity,
    turns: activityTurns,
    participants,
    teams: teamsList
  }
}
