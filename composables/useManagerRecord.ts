import { ref, onMounted } from 'vue'
import { useSupabaseWrapper } from '~/composables/useSupabase'

/** Charge l'enregistrement à modifier. L'établissement est vérifié aussi : on ne modifie pas celui d'un autre. */
export const useManagerRecord = (table: string, id: string, establishmentId: string) => {
  const { client } = useSupabaseWrapper()
  const record = ref<any>(null)
  const loading = ref(true)

  onMounted(async () => {
    const { data } = await (client as any)
      .from(table)
      .select('*')
      .eq('id', id)
      .eq('establishment_id', establishmentId)
      .maybeSingle()
    record.value = data
    loading.value = false
  })

  return { record, loading }
}
