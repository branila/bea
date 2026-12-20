import { arrayContains, not, or, sql } from 'drizzle-orm'
import { users } from '$schema'

// Real school classes start with the year, 1 to 5: test classes above the 5th year (where external admins
// put themselves to stay out of the way) and PROF (teachers) are left out. Users with no class never match
export const inSchoolClass = sql<boolean>`${users.class} ~ '^[1-5]'`

// External admins (an admin outside the school classes) register only to test the platform, so they're kept out
// of participant lists and counts. An admin who is also a student, teachers and students with no class still count
export const notExternalAdmin = or(not(arrayContains(users.roles, ['amministratore'])), inSchoolClass)!
