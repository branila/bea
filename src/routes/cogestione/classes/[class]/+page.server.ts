import type { PageServerLoad } from './$types'
import { error } from '@sveltejs/kit'
import { db } from '$db'
import { eq } from 'drizzle-orm'
import { registrations, turns, activities, users } from '$schema'

export const load: PageServerLoad = async ({ locals, params }) => {
  const queriedClass = params.class.toUpperCase()

  if (queriedClass != locals.user?.class && !locals.user?.roles.includes('amministratore') && !locals.user?.roles.includes('docente')) {
    error(403, 'Non hai accesso a questa classe')
  }

  const [studentsQueryError, students] = await goCatch(
    db.select()
      .from(users)
      .where(eq(users.class, queriedClass))
      .orderBy(users.surname, users.name)
  )

  if (studentsQueryError || students.length == 0) {
    error(400, `Classe ${queriedClass} non trovata`)
  }

  const [studentRegistrationsQueryError, allRegistrations] = await goCatch(
    db.select({
      userEmail: users.email,
      activityName: activities.name,
      day: turns.day,
      startTime: turns.start,
      endTime: turns.end,
    })
      .from(registrations)
      .innerJoin(turns, eq(registrations.turn, turns.id))
      .innerJoin(activities, eq(turns.activity, activities.name))
      .innerJoin(users, eq(registrations.user, users.email))
      .where(eq(users.class, queriedClass))
      .orderBy(turns.day, turns.start)
  )

  if (studentRegistrationsQueryError) {
    error(400, 'Errore nel caricamento delle registrazioni')
  }

  const [turnTimesQueryError, turnTimes] = await goCatch(
    db.selectDistinct({ day: turns.day, start: turns.start, end: turns.end })
      .from(turns)
  )

  if (turnTimesQueryError) {
    error(400, 'Errore nel caricamento dei giorni dell\'evento')
  }

  // Every turn start and end splits the day, so the slots between them never overlap a turn change
  const boundaries = new Map<string, Set<string>>()

  for (const { day, start, end } of turnTimes) {
    boundaries.set(day, (boundaries.get(day) ?? new Set<string>()).add(start).add(end))
  }

  const slots = [...boundaries.keys()].sort()
    .flatMap(day => {
      const times = [...boundaries.get(day)!].sort()

      return times.slice(0, -1).map((start, i) => ({ day, start, end: times[i + 1] }))
    })
    .map((slot, id) => ({ id, ...slot }))

  if (slots.length == 0) {
    error(404, 'Non ci sono ancora turni per la cogestione')
  }

  return {
    students,
    registrations: allRegistrations,
    slots
  }
}
