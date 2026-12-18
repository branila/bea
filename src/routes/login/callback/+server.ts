import { decodeIdToken, type OAuth2Tokens } from 'arctic'
import { error, redirect, type Cookies, type RequestEvent } from '@sveltejs/kit'
import { google } from '$lib/server/auth'
import { ENV } from '$env/static/private'
import { randomBytes } from 'crypto'
import { db } from '$lib/server/db'
import { sessions, users } from '$lib/schema'
import { eq } from 'drizzle-orm'
import { ensureTicket } from '$lib/server/db/utils'
import notify from '$lib/utils/notify'

type GoogleUserData = {
  sub: string,
  given_name?: string,
  family_name?: string,
  email: string
}

// Expected errors thrown with error() skip handleError, so failed logins
// would leave no trace: log and notify them before responding
async function fail(message: string, details: Record<string, unknown>): Promise<never> {
  const msg = `Login failed: ${message}\n\n${JSON.stringify(details, null, 2)}`

  console.error(msg)
  await notify(msg)

  error(400, message)
}

export async function GET({ cookies, url, request }: RequestEvent) {
  const userAgent = request.headers.get('user-agent')

  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  const storedState = cookies.get('google_oauth_state') ?? null
  const codeVerifier = cookies.get('google_code_verifier') ?? null

  if (!code || !state || !storedState || !codeVerifier) {
    return fail('Parametri di autenticazione OAuth mancanti o invalidi', {
      googleError: url.searchParams.get('error'),
      hasCode: !!code,
      hasState: !!state,
      hasStoredState: !!storedState,
      hasCodeVerifier: !!codeVerifier,
      userAgent
    })
  }

  if (state !== storedState) {
    return fail('Intercettato possibile attacco CSRF', { userAgent })
  }

  // Exchange authorization code for OAuth tokens
  const [invalidAuthCodeError, tokens] = await goCatch(
    google.validateAuthorizationCode(code!, codeVerifier!)
  )

  if (invalidAuthCodeError || !tokens) {
    return fail('Impossibile validare il codice di autorizzazione google', {
      reason: invalidAuthCodeError?.message,
      userAgent
    })
  }

  const {
    sub: googleId, given_name, family_name, email
  } = decodeIdToken(tokens.idToken()) as GoogleUserData

  if (!googleId || !email) {
    return fail('Invalid or incomplete ID token claims', {
      hasSub: !!googleId,
      hasEmail: !!email,
      userAgent
    })
  }

  // Google may omit name claims when the profile fields are empty
  const name = given_name || email.split('@')[0]
  const surname = family_name || ''

  let [user] = await db.select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1)

  if (!user) {
    [user] = await db.insert(users)
      .values({
        email, name, surname, googleId,
        roles: email.includes('studente') ? ['studente'] : ['docente']
      })
      .returning()
  }

  // Teachers don't attend the event, so they get no ticket
  if (!user.roles.includes('docente')) {
    await ensureTicket(user.email)
  }

  let [session] = await db.select()
    .from(sessions)
    .where(eq(sessions.user, user.email))

  const sevenDays = 7 * 24 * 60 * 60 * 1000
  const expiration = new Date(Date.now() + sevenDays)

  if (session) {
    // Refresh session expiration
    await db.update(sessions)
      .set({ expiration })
      .where(eq(sessions.id, session.id))
  } else {
    const id = randomBytes(64).toString('hex');

    // Create new session for the user
    [session] = await db.insert(sessions)
      .values({ id, user: user.email, expiration })
      .returning()
  }

  cookies.set('session_id', session.id, {
    path: '/',
    httpOnly: true,
    secure: ENV === 'production',
    sameSite: 'lax',
    expires: expiration
  })

  redirect(302, '/cogestione')
}
