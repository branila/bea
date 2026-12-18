import { eq } from 'drizzle-orm'
import { tickets } from '$lib/schema'
import { db } from './index'

export async function generateUniqueTicketId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789'
  let attempts = 0
  const maxAttempts = 100

  while (attempts < maxAttempts) {
    const id = Array.from({ length: 4 }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join('')

    const existing = await db.select().from(tickets).where(eq(tickets.id, id))
    if (existing.length === 0) return id

    attempts++
  }

  throw new Error('Impossibile generare un ID unico dopo diversi tentativi')
}

// Creates the user's ticket if missing; safe to call on every login
export async function ensureTicket(email: string) {
  const [existing] = await db.select({ id: tickets.id })
    .from(tickets)
    .where(eq(tickets.user, email))
    .limit(1)

  if (existing) return

  const id = await generateUniqueTicketId()

  // A concurrent login may have created it in the meantime
  await db.insert(tickets)
    .values({ id, user: email })
    .onConflictDoNothing({ target: tickets.user })
}
