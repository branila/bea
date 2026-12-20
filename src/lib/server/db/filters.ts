import { sql } from 'drizzle-orm'
import { users } from '$schema'

// Real school classes start with the year, 1 to 5: test classes above the 5th year (where external admins
// put themselves to stay out of the way) and PROF (teachers) are left out. Users with no class never match
export const inSchoolClass = sql<boolean>`${users.class} ~ '^[1-5]'`
