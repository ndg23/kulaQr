export const formatPrice = (price: number | string | null | undefined) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    maximumFractionDigits: 0
  }).format(Number(price) || 0)
}

export const formatDate = (date: string) => {
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short'
  }).format(new Date(date))
}

export const formatTime = (date: string) => {
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date))
}

/** Heure seule aujourd'hui, sinon « 21 déc., 23:24 » */
export const formatWhen = (date: string) => {
  const value = new Date(date)
  if (value.toDateString() === new Date().toDateString()) return formatTime(date)
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  }).format(value)
}

/** Temps écoulé, court : « 12 min », « 2 h », puis la date */
export const formatElapsed = (date: string, now = Date.now()) => {
  const minutes = Math.floor((now - new Date(date).getTime()) / 60000)
  if (minutes < 1) return "à l'instant"
  if (minutes < 60) return `${minutes} min`
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h`
  return formatWhen(date)
}
