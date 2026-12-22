<template>
  <OrderSheet :open="open" :establishment-id="establishmentId" :save="save" @close="emit('close')" />
</template>

<script setup lang="ts">
import type { OrderDraft } from '~/components/OrderComposer.vue'
import OrderSheet from '~/components/OrderSheet.vue'
import { useCustomToast } from '~/composables/useToast'

const props = defineProps<{ open: boolean, establishmentId: string }>()
const emit = defineEmits<{ (e: 'close'): void, (e: 'created'): void }>()

const supabase = useSupabaseClient() as any
const { showToast } = useCustomToast()
const setStatus = (orderId: string, status: string) =>
  supabase.rpc('staff_set_order_status', {
    p_token: JSON.parse(localStorage.getItem('staff_session') || '{}').token,
    p_order_id: orderId,
    p_status: status
  })

const save = async ({ order, items }: OrderDraft) => {
  // Le personnel n'a pas de compte Supabase : la commande part « en attente », comme celle d'un client,
  // avec un identifiant créé ici, puis la session PIN la confirme et l'associe au membre.
  const id = crypto.randomUUID()
  const { error } = await supabase
    .from('orders')
    .insert({ ...order, id, establishment_id: props.establishmentId, status: 'pending' })
  if (error) throw error

  const { error: itemsError } = await supabase.from('order_items').insert(items.map(item => ({ ...item, order_id: id })))
  if (itemsError) {
    // Pas de commande vide en cuisine
    await setStatus(id, 'cancelled')
    throw itemsError
  }

  const { data: confirmed, error: confirmError } = await setStatus(id, 'confirmed')
  if (confirmError || !confirmed) {
    // La commande existe : ne pas proposer de la renvoyer, il reste à l'accepter
    console.error('Confirmation de la commande :', confirmError)
    showToast.success('Commande créée', 'Acceptez-la dans « Nouvelles »')
  } else {
    showToast.success('Commande envoyée en cuisine')
  }
  emit('created')
}
</script>
