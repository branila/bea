import type { PageServerLoad } from './$types'
import { error } from '@sveltejs/kit'
import { db } from '$db'
import { users } from '$schema'
import hasRoles from '$lib/utils/has-roles'
import { inSchoolClass } from '$db/filters'

export const load: PageServerLoad = async ({ locals }) => {
  if (!hasRoles(locals.user!, 'amministratore', 'docente')) {
    error(403, 'Non hai accesso alle classi')
  }

  const [queryError, rows] = await goCatch(
    db.selectDistinct({ name: users.class })
      .from(users)
      .where(inSchoolClass)
      .orderBy(users.class)
  )

  if (queryError) {
    error(500, 'Errore nel caricamento delle classi')
  }

  return {
    classes: rows.map(row => row.name!)
  }
}
