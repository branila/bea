import type { PageServerLoad } from './$types'
import { error } from '@sveltejs/kit'
import { db } from '$db'
import { activities, registrations, turns, users } from '$schema'
import { and, countDistinct, eq } from 'drizzle-orm'
import { notExternalAdmin } from '$db/filters'
import hasRoles from '$lib/utils/has-roles'

export const load: PageServerLoad = async ({ locals }) => {
  if (!hasRoles(locals.user!, 'amministratore', 'docente')) {
    error(403, 'Non hai accesso alle attività')
  }

  // Left joins keep the activities with no turns or no registrations yet
  const [queryError, rows] = await goCatch(
    db.select({
      name: activities.name,
      type: activities.type,
      turns: countDistinct(turns.id),
      participants: countDistinct(users.email)
    })
      .from(activities)
      .leftJoin(turns, eq(turns.activity, activities.name))
      .leftJoin(registrations, eq(registrations.turn, turns.id))
      // External admins are left out of the count, like from the participants list of each activity
      .leftJoin(users, and(eq(users.email, registrations.user), notExternalAdmin))
      .groupBy(activities.name, activities.type)
      .orderBy(activities.name)
  )

  if (queryError) {
    error(500, 'Errore nel caricamento delle attività')
  }

  return { activities: rows }
}
