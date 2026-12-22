// Statuts de commande : libellés, couleurs et étapes définis UNE seule fois (gérant et personnel).

const STATUSES: Record<string, { label: string, badge: string }> = {
  pending: { label: 'Nouvelle', badge: 'bg-yellow-100 text-yellow-900' },
  confirmed: { label: 'À préparer', badge: 'bg-blue-100 text-blue-900' },
  processing: { label: 'En préparation', badge: 'bg-orange-100 text-orange-900' },
  ready: { label: 'Prête', badge: 'bg-green-100 text-green-900' },
  delivered: { label: 'Servie', badge: 'bg-green-100 text-green-900' },
  completed: { label: 'Terminée', badge: 'bg-green-100 text-green-900' },
  cancelled: { label: 'Annulée', badge: 'bg-gray-200 text-gray-700' }
}

/** Étapes d'une commande en cours, dans l'ordre : une colonne par étape sur l'écran Commandes */
export const ORDER_STEPS = [
  { status: 'pending', title: 'Nouvelles', dot: 'bg-[#FFEA00]' },
  { status: 'confirmed', title: 'À préparer', dot: 'bg-[#2962FF]' },
  { status: 'processing', title: 'En préparation', dot: 'bg-kula-500' }
]
export const ACTIVE_ORDER_STATUSES = ORDER_STEPS.map(step => step.status)

export const orderStatus = (status: string) =>
  STATUSES[status] || { label: status, badge: 'bg-gray-200 text-gray-700' }

const NEXT_STEPS: Record<string, { status: string, label: string }> = {
  pending: { status: 'confirmed', label: 'Accepter' },
  confirmed: { status: 'processing', label: 'Commencer' },
  processing: { status: 'completed', label: 'Terminer' }
}
export const nextOrderStep = (status: string) => NEXT_STEPS[status]

/** Seule une commande pas encore acceptée peut être annulée */
export const canCancelOrder = (status: string) => status === 'pending'

/** Référence stable d'une commande (ne change pas quand de nouvelles commandes arrivent) */
export const orderRef = (id: string) => `#${id.slice(-4).toUpperCase()}`

export const orderTable = (order: any): string =>
  String(order?.tables?.table_number || order?.table_number || '–')

/** « Table 4 », ou « À emporter » sans table */
export const orderTitle = (order: any): string =>
  order?.tables?.table_number || order?.table_number ? `Table ${orderTable(order)}` : 'À emporter'

export const orderItemName = (item: any): string => item?.products?.name || 'Produit supprimé'
