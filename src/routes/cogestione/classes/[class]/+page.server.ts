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

  // Get students in the class
  const [studentsQueryError, students] = await goCatch(
    db.select()
      .from(users)
      .where(eq(users.class, queriedClass))
      .orderBy(users.surname, users.name)
  )
  
  if (studentsQueryError || students.length == 0) {
    error(400, `Classe ${queriedClass} non trovata`)
  }

  // Get all registrations with activity details including day and time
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
      .where(eq(users.class, queriedClass)) // Filter by class
      .orderBy(turns.day, turns.start) // Sort by day, then by start time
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

  const eventDays = [...boundaries.keys()].sort().map(day => {
    const times = [...boundaries.get(day)!].sort()

    return {
      date: day,
      slots: times.slice(0, -1).map((start, i) => ({ start, end: times[i + 1] }))
    }
  })

  if (eventDays.length == 0) {
    error(404, 'Non ci sono ancora turni per la cogestione')
  }

  return {
    students,
    registrations: allRegistrations,
    eventDays
  }
}
