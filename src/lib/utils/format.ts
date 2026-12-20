// formatDate turns a YYYY-MM-DD date into a short Italian label like "lun 3 feb"
export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('it-IT', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  })
}

// formatTime drops the seconds from the HH:MM:SS times the database returns
export function formatTime(time: string): string {
  return time.slice(0, 5)
}
