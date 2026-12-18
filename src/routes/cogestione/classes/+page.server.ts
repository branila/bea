import type { PageServerLoad } from './$types'
import { error } from '@sveltejs/kit'
import { db } from '$db'
import { isNotNull } from 'drizzle-orm'
import { users } from '$schema'
import hasRoles from '$lib/utils/has-roles'

export const load: PageServerLoad = async ({ locals }) => {
  if (!hasRoles(locals.user!, 'amministratore', 'docente')) {
    error(403, 'Non hai accesso alle classi')
  }

  const [queryError, rows] = await goCatch(
    db.selectDistinct({ name: users.class })
      .from(users)
      .where(isNotNull(users.class))
      .orderBy(users.class)
  )

  if (queryError) {
    error(500, 'Errore nel caricamento delle classi')
  }

  return {
    // Only real school classes: test classes above the 5th year and PROF (teachers) are left out
    classes: rows.map(row => row.name!).filter(name => /^[1-5]/.test(name))
  }
}
