import type { PageServerLoad } from './$types'
import { error, redirect } from '@sveltejs/kit'
import { db } from '$db'
import { tickets, eventDays } from '$lib/schema'
import { eq } from 'drizzle-orm'
import goCatch from '$lib/utils/go-catch'
import QRCode from 'qrcode'

// Editions run in June (summer) or December (winter)
function getEventName(firstDay: string | undefined): string {
  if (!firstDay) {
    return 'Cogestione'
  }

  const [year, month] = firstDay.split('-').map(Number)
  const season = month > 6 ? 'Invernale' : 'Estiva'

  return `Cogestione ${season} ${year}`
}

export const load: PageServerLoad = async ({ parent, locals }) => {
  // Cerca il ticket dell'utente
  let ticketResult = await db
    .select()
    .from(tickets)
    .where(eq(tickets.user, locals.user!.email))
    .limit(1)

  if (!ticketResult || ticketResult.length === 0) {
    redirect(302, '/cogestione/registration')
  }

  const ticket = ticketResult[0]

  // Recupera tutti i giorni dell'evento
  let eventDaysResult = await db
    .select()
    .from(eventDays)
    .orderBy(eventDays.date)

  // SVG stays sharp at any size, so one image serves both the ticket and the fullscreen view
  const qrSvg = await QRCode.toString(ticket.id, { type: 'svg', margin: 1 })

  return {
    user: locals.user!,
    ticket,
    eventDays: eventDaysResult || [],
    eventName: getEventName(eventDaysResult[0]?.date),
    qrCode: `data:image/svg+xml,${encodeURIComponent(qrSvg)}`
  }
}
