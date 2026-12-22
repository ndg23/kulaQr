import { ref, onUnmounted } from 'vue'
import { useCustomToast } from '~/composables/useToast'
import { useSound } from '~/composables/useSound'
import { ACTIVE_ORDER_STATUSES, orderRef, orderStatus, orderTitle } from '~/utils/orders'

export type OrderView = 'active' | 'done'

const PAGE_SIZE = 30
const UNDO_DELAY = 8000
const ORDER_FIELDS = `
  *,
  establishments(id, name, is_active, user_id),
  tables(id, table_number, type, section_name),
  staff(id, username),
  items:order_items(id, quantity, unit_price, notes, products(name, image_url))
`

// Commandes d'un établissement (gérant) ou de toute la plateforme (admin, sans identifiant) :
// une seule requête avec tables et articles, partagée par toutes les listes.
export const useOrderList = (establishmentId?: string) => {
  const supabase = useSupabaseClient() as any
  const { showToast } = useCustomToast()
  const { playNewOrderSound } = useSound()

  const orders = ref<any[]>([])
  const total = ref(0)
  const loading = ref(true)
  const failed = ref(false)
  const busyIds = ref<string[]>([])
  /** Dernière étape franchie, annulable pendant quelques secondes */
  const undoable = ref<{ order: any, from: string } | null>(null)

  let undoTimer: ReturnType<typeof setTimeout> | undefined
  let request = 0
  let loaded = false
  let current: { view: OrderView, limit: number, filters: Record<string, string> } =
    { view: 'active', limit: PAGE_SIZE, filters: {} }

  const fetchOrders = async () => {
    let query = supabase
      .from('orders')
      .select(ORDER_FIELDS, { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(current.limit)
    if (establishmentId) query = query.eq('establishment_id', establishmentId)
    for (const [column, value] of Object.entries(current.filters)) {
      if (value) query = query.eq(column, value)
    }
    query = current.view === 'active'
      ? query.in('status', ACTIVE_ORDER_STATUSES)
      : query.not('status', 'in', `(${ACTIVE_ORDER_STATUSES.join(',')})`)

    const { data, error, count } = await query
    if (error) throw error
    return { data: data || [], count: count || 0 }
  }

  /** `silent` relit la vue sans indicateur de chargement ; `alert` signale les nouvelles commandes */
  const run = async ({ silent = false, alert = false } = {}) => {
    const id = ++request
    if (!silent) loading.value = true
    try {
      const result = await fetchOrders()
      if (id !== request) return // une demande plus récente est partie entre-temps
      // La liste est triée du plus récent au plus ancien : la première date suffit
      const newest = orders.value[0]?.created_at || ''
      if (alert && loaded && result.data.some((order: any) => order.status === 'pending' && order.created_at > newest)) {
        playNewOrderSound()
        showToast.success('Nouvelle commande')
      }
      orders.value = result.data
      total.value = result.count
      failed.value = false
      loaded = true
    } catch (error) {
      if (id !== request) return
      console.error('Chargement des commandes :', error)
      // Une relecture ratée garde la liste affichée
      if (!silent) failed.value = true
      showToast.error('Erreur', 'Impossible de charger les commandes')
    } finally {
      if (id === request) loading.value = false
    }
  }

  const load = (view: OrderView = 'active', limit = PAGE_SIZE, filters: Record<string, string> = {}) => {
    current = { view, limit, filters }
    loaded = false
    return run()
  }
  const reload = () => run({ silent: loaded, alert: true })
  const loadMore = () => {
    current.limit += PAGE_SIZE
    return run({ silent: true })
  }

  const clearUndo = () => {
    clearTimeout(undoTimer)
    undoable.value = null
  }
  onUnmounted(() => clearTimeout(undoTimer))

  /** Change l'étape tout de suite à l'écran, puis l'enregistre */
  const setStatus = async (order: any, status: string, canUndo = true) => {
    if (busyIds.value.includes(order.id)) return
    const from = order.status
    busyIds.value = [...busyIds.value, order.id]
    order.status = status
    clearUndo()
    try {
      // Le statut lu à l'écran est vérifié : on n'écrase pas une étape faite par le personnel
      const { data, error } = await supabase
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', order.id)
        .eq('status', from)
        .select('id')
      if (error) throw error
      if (!data?.length) {
        showToast.error('Commande déjà mise à jour', 'Le statut de cette commande a changé')
      } else if (canUndo && ACTIVE_ORDER_STATUSES.includes(status)) {
        // Terminer enregistre aussi le paiement : cette étape ne s'annule pas d'un geste
        undoable.value = { order, from }
        undoTimer = setTimeout(clearUndo, UNDO_DELAY)
      } else {
        showToast.success(`${orderTitle(order)} · ${orderRef(order.id)}`, orderStatus(status).label)
      }
      if (loaded) await run({ silent: true, alert: true })
    } catch (error) {
      order.status = from
      console.error('Mise à jour de la commande :', error)
      showToast.error('Erreur', 'Impossible de mettre à jour la commande')
    } finally {
      busyIds.value = busyIds.value.filter(id => id !== order.id)
    }
  }

  const undo = async () => {
    const last = undoable.value
    if (last) await setStatus({ ...last.order }, last.from, false)
  }

  const fetchOrder = async (orderId: string) => {
    let query = supabase.from('orders').select(ORDER_FIELDS).eq('id', orderId)
    if (establishmentId) query = query.eq('establishment_id', establishmentId)
    const { data, error } = await query.maybeSingle()
    if (error) throw error
    return data
  }

  return { orders, total, loading, failed, busyIds, undoable, load, reload, loadMore, setStatus, undo, fetchOrder }
}
