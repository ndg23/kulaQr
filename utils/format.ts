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
