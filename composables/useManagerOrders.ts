import { ref } from 'vue'
import { useCustomToast } from '~/composables/useToast'
import { useSound } from '~/composables/useSound'
import { ACTIVE_ORDER_STATUSES, orderRef, orderStatus } from '~/utils/orders'

export type OrderView = 'active' | 'done' | 'all'

const PAGE_SIZE = 30
const ORDER_FIELDS = `
  *,
  tables(id, table_number, type, section_name),
  staff(id, username),
  items:order_items(id, quantity, unit_price, notes, products(name, image_url))
`

// Commandes d'un établissement côté gérant : une seule requête avec tables et articles,
// partagée par le tableau de bord, la liste et la page d'une commande.
export const useManagerOrders = (establishmentId: string) => {
  const supabase = useSupabaseClient() as any
  const { showToast } = useCustomToast()
  const { playNewOrderSound } = useSound()

  const orders = ref<any[]>([])
  const total = ref(0)
  const loading = ref(true)
  const failed = ref(false)
  const updatingId = ref<string | null>(null)

  let request = 0
  let loaded = false
  let current: { view: OrderView, limit: number } = { view: 'active', limit: PAGE_SIZE }

  const fetchOrders = async (view: OrderView, limit: number) => {
    let query = supabase
      .from('orders')
      .select(ORDER_FIELDS, { count: 'exact' })
      .eq('establishment_id', establishmentId)
      .order('created_at', { ascending: false })
      .limit(limit)
    if (view === 'active') query = query.in('status', ACTIVE_ORDER_STATUSES)
    if (view === 'done') query = query.not('status', 'in', `(${ACTIVE_ORDER_STATUSES.join(',')})`)

    const { data, error, count } = await query
    if (error) throw error
    return { data: data || [], count: count || 0 }
  }

  /** `silent` relit la vue sans indicateur de chargement ; `alert` signale les nouvelles commandes */
  const run = async ({ silent = false, alert = false } = {}) => {
    const id = ++request
    if (!silent) loading.value = true
    try {
      const result = await fetchOrders(current.view, current.limit)
      if (id !== request) return // une demande plus récente est partie entre-temps
      // La liste est triée du plus récent au plus ancien : la première date suffit
      const newest = orders.value[0]?.created_at || ''
      if (alert && loaded && result.data.some((order: any) => order.status === 'pending' && order.created_at > newest)) {
        playNewOrderSound()
        showToast.success('Nouvelle commande', 'Elle est en haut de la liste')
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

  const load = (view: OrderView = 'active', limit = PAGE_SIZE) => {
    current = { view, limit }
    loaded = false
    return run()
  }
  const reload = () => run({ silent: loaded, alert: true })
  const loadMore = () => {
    current.limit += PAGE_SIZE
    return run({ silent: true })
  }

  const setStatus = async (order: any, status: string) => {
    if (updatingId.value) return
    updatingId.value = order.id
    try {
      // Le statut lu à l'écran est vérifié : on n'écrase pas une étape faite par le personnel
      const { data, error } = await supabase
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', order.id)
        .eq('establishment_id', establishmentId)
        .eq('status', order.status)
        .select('id')
      if (error) throw error
      if (data?.length) {
        showToast.success(`Commande ${orderRef(order.id)}`, orderStatus(status).label)
      } else {
        showToast.error('Commande déjà mise à jour', 'Le statut de cette commande a changé')
      }
      if (loaded) await run({ silent: true, alert: true })
    } catch (error) {
      console.error('Mise à jour de la commande :', error)
      showToast.error('Erreur', 'Impossible de mettre à jour la commande')
    } finally {
      updatingId.value = null
    }
  }

  const fetchOrder = async (orderId: string) => {
    const { data, error } = await supabase
      .from('orders')
      .select(ORDER_FIELDS)
      .eq('id', orderId)
      .eq('establishment_id', establishmentId)
      .maybeSingle()
    if (error) throw error
    return data
  }

  return { orders, total, loading, failed, updatingId, load, reload, loadMore, setStatus, fetchOrder }
}
