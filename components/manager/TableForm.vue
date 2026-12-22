<template>
  <PageForm
    :title="table ? 'Modifier la table' : 'Nouvelle table'"
    :subtitle="table ? `Table ${table.table_number}` : 'Son QR code est créé automatiquement'"
    :back-to="`/manager/${slug}/tables`"
    back-label="Retour aux tables"
    :submit-label="table ? 'Mettre à jour' : 'Créer la table'"
    :loading="loading"
    :error="error"
    @submit="handleSubmit"
  >
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <FloatLabelInput id="table-number" v-model="form.number" type="number" label="Numéro de la table" :error="errors.number" :show-char-count="false" pill required />
      <FloatLabelSelect id="table-type" v-model="form.type" label="Type" pill required>
        <option value="SIMPLE">Simple</option>
        <option value="STANDARD">Standard</option>
        <option value="VIP">VIP</option>
      </FloatLabelSelect>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <FloatLabelSelect id="table-section" v-model="form.section_name" label="Section" pill required>
        <option v-for="s in sections" :key="s" :value="s">{{ s }}</option>
      </FloatLabelSelect>
      <FloatLabelSelect id="table-floor" v-model="form.floor_level" label="Étage" pill>
        <option value="">Non précisé</option>
        <option v-for="f in floors" :key="f" :value="f">{{ f }}</option>
      </FloatLabelSelect>
    </div>

    <FloatLabelInput id="table-capacity" v-model="form.capacity" type="number" label="Capacité (places)" :show-char-count="false" pill />

    <FloatLabelTextarea id="table-location" v-model="form.location_description" label="Emplacement (bar, terrasse...)" />
  </PageForm>
</template>

<script setup lang="ts">
import FloatLabelTextarea from '~/components/FloatLabelTextarea.vue'
import { ref } from 'vue'
import { useSupabaseWrapper } from '~/composables/useSupabase'
import { useCustomToast } from '~/composables/useToast'
import { tableMenuUrl } from '~/utils/tableQr'

const props = defineProps<{
  slug: string
  table?: any
}>()

const { client: supabase } = useSupabaseWrapper()
const { showToast } = useCustomToast()

const sections = ['Salle principale', 'Terrasse', 'Bar', 'Salle privée', 'Extérieur', 'Entrée']
const floors = ['Rez-de-chaussée', '1er étage', '2ème étage', 'Sous-sol']

const loading = ref(false)
const error = ref('')
const errors = ref({ number: '' })
const form = ref({
  number: String(props.table?.table_number ?? ''),
  type: props.table?.type || 'STANDARD',
  section_name: props.table?.section_name || sections[0],
  floor_level: props.table?.floor_level || '',
  capacity: props.table?.capacity ? String(props.table.capacity) : '',
  location_description: props.table?.location_description || ''
})

const handleSubmit = async () => {
  errors.value = { number: '' }
  const number = parseInt(form.value.number, 10)
  if (!(number > 0)) {
    errors.value.number = "Le numéro de la table doit être supérieur à 0"
    return
  }
  loading.value = true
  error.value = ''
  try {
    const payload = {
      table_number: String(number),
      type: form.value.type,
      section_name: form.value.section_name,
      floor_level: form.value.floor_level || null,
      capacity: form.value.capacity ? Number(form.value.capacity) : null,
      location_description: form.value.location_description.trim() || null,
      // Le QR code suit toujours le numéro de la table
      qr_code_url: tableMenuUrl(props.slug, number),
      qr_code_generated: true
    }

    if (props.table?.id) {
      const { error: updateError } = await supabase.from('tables').update(payload).eq('id', props.table.id)
      if (updateError) throw new Error(updateError.code === '23505' ? 'Ce numéro est déjà utilisé' : updateError.message)
      showToast.success(`Table ${number} modifiée`)
    } else {
      const { data: created, error: insertError } = await supabase
        .from('tables')
        .insert({ ...payload, establishment_id: props.slug })
        .select('id')
        .single()
      if (insertError) {
        // tables(establishment_id, table_number) est unique
        throw new Error(insertError.code === '23505' ? 'Ce numéro est déjà utilisé' : insertError.message)
      }
      showToast.success(`Table ${number} créée`, 'Son QR code est prêt à imprimer')
      return await navigateTo(`/manager/${props.slug}/tables/${created.id}/qr`)
    }
    await navigateTo(`/manager/${props.slug}/tables`)
  } catch (err: any) {
    error.value = err?.message || "Impossible d'enregistrer la table"
    showToast.error(error.value)
  } finally {
    loading.value = false
  }
}
</script>
