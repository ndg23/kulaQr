<template>
  <div>
    <PageHeader
      title="QR & tables"
      description="Un QR code par table pour commander"
      :action="{ label: 'Nouvelle table', to: `${base}/new` }"
    >
      <template v-if="tables.length" #actions>
        <button
          type="button"
          class="h-11 px-5 rounded-full bg-gray-100 hover:bg-gray-200 text-sm font-bold text-gray-900 inline-flex items-center gap-2 disabled:opacity-50"
          :disabled="printing"
          @click="printAll"
        >
          <Printer class="w-4 h-4" />
          {{ printing ? 'Préparation...' : 'Imprimer tous les QR' }}
        </button>
      </template>
    </PageHeader>

    <PageState v-if="loading" loading />
    <PageState v-else-if="!tables.length" title="Aucune table" text="Créez votre première table pour obtenir son QR code" />

    <template v-else>
      <input
        v-model="search"
        type="search"
        aria-label="Rechercher une table"
        placeholder="Rechercher une table ou une zone"
        class="w-full h-[55px] px-[21px] mb-[21px] rounded-full border border-gray-200 focus:border-gray-900 focus:outline-none"
      />
      <PageState v-if="!filteredTables.length" title="Aucune table trouvée" />

      <ul v-else class="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-[13px]">
        <li v-for="table in filteredTables" :key="table.id" class="flex items-center gap-[13px] rounded-[34px] border border-gray-200 p-[13px]">
          <NuxtLink :to="`${base}/${table.id}/edit`" class="flex-1 min-w-0 flex items-center gap-[13px]">
            <span
              class="w-[55px] h-[55px] flex-shrink-0 rounded-full flex items-center justify-center text-[21px] font-black"
              :class="table.type === 'VIP' ? 'bg-[#7050FF] text-white' : 'bg-gray-900 text-white'"
            >{{ table.table_number }}</span>
            <span class="min-w-0">
              <span class="block font-extrabold text-gray-900">Table {{ table.table_number }}{{ table.type === 'VIP' ? ' · VIP' : '' }}</span>
              <span class="block text-sm text-gray-500 truncate">{{ placeOf(table) }}</span>
            </span>
          </NuxtLink>

          <template v-if="table.qr_code_generated">
            <a
              :href="table.qr_code_url"
              target="_blank"
              rel="noopener"
              :aria-label="`Ouvrir le menu de la table ${table.table_number}`"
              title="Ouvrir le menu"
              class="w-11 h-11 flex-shrink-0 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700"
            >
              <ExternalLink class="w-5 h-5" />
            </a>
            <NuxtLink
              :to="`${base}/${table.id}/qr`"
              :aria-label="`QR code de la table ${table.table_number}`"
              title="Voir le QR code"
              class="w-11 h-11 flex-shrink-0 rounded-full bg-[#FF007F] flex items-center justify-center text-black"
            >
              <QrCode class="w-5 h-5" />
            </NuxtLink>
          </template>
          <button
            v-else
            type="button"
            class="h-11 px-4 flex-shrink-0 rounded-full bg-gray-900 text-white text-sm font-bold"
            @click="createQr(table)"
          >
            Créer le QR
          </button>
          <button
            type="button"
            :aria-label="`Supprimer la table ${table.table_number}`"
            class="w-11 h-11 -ml-2 flex-shrink-0 rounded-full flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-gray-100"
            @click="deleteTable(table)"
          >
            <Trash2 class="w-5 h-5" />
          </button>
        </li>
      </ul>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ExternalLink, Printer, QrCode, Trash2 } from 'lucide-vue-next'
import { useCustomToast } from '~/composables/useToast'
import { useEstablishment } from '~/composables/useEstablishment'
import { encodeTableHashids } from '~/utils/secure-encoding'

definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const slug = String(route.params.slug)
const base = `/manager/${slug}/tables`
const supabase = useSupabaseClient() as any
const { showToast } = useCustomToast()
const { establishment } = useEstablishment()

const tables = ref<any[]>([])
const loading = ref(true)
const printing = ref(false)
const search = ref('')

const placeOf = (table: any): string =>
  table.location_description
  || [table.section_name, table.floor_level].filter(Boolean).join(' · ')
  || table.description
  || 'Sans emplacement'

const filteredTables = computed(() => {
  const query = search.value.trim().toLowerCase()
  if (!query) return tables.value
  return tables.value.filter(table =>
    String(table.table_number).toLowerCase().includes(query) || placeOf(table).toLowerCase().includes(query)
  )
})

const loadTables = async () => {
  const { data, error } = await supabase.from('tables').select('*').eq('establishment_id', slug)
  if (error) {
    console.error('Chargement des tables :', error)
    showToast.error('Erreur', 'Impossible de charger les tables')
  }
  // Tri numérique : 2 avant 10
  tables.value = (data || []).sort((a: any, b: any) =>
    String(a.table_number).localeCompare(String(b.table_number), 'fr', { numeric: true })
  )
  loading.value = false
}

/** Enregistre l'adresse du menu de la table (numéro encodé) */
const saveQr = async (table: any) => {
  const url = `${window.location.origin}/qr/${slug}?q=${encodeTableHashids(parseInt(table.table_number, 10), slug)}`
  const { error } = await supabase
    .from('tables')
    .update({ qr_code_url: url, qr_code_generated: true })
    .eq('id', table.id)
  if (error) throw error
  table.qr_code_url = url
  table.qr_code_generated = true
}

const createQr = async (table: any) => {
  try {
    await saveQr(table)
    showToast.success('QR code créé', `Table ${table.table_number}`)
  } catch (error) {
    console.error('Création du QR code :', error)
    showToast.error('Erreur', 'Impossible de créer le QR code')
  }
}

const deleteTable = async (table: any) => {
  if (!confirm(`Supprimer la table ${table.table_number} ? Son QR code ne fonctionnera plus.`)) return
  const { error } = await supabase.from('tables').delete().eq('id', table.id)
  if (error) {
    console.error('Suppression de la table :', error)
    return showToast.error('Erreur', 'Impossible de supprimer la table')
  }
  tables.value = tables.value.filter(t => t.id !== table.id)
  showToast.success('Table supprimée')
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))

const printAll = async () => {
  const win = window.open('', '_blank')
  if (!win) return showToast.error('Impression', 'Veuillez autoriser les popups')
  printing.value = true
  try {
    const QRCode = (await import('qrcode')).default
    const cards: string[] = []
    for (const table of tables.value) {
      if (!table.qr_code_url) await saveQr(table)
      const image = await QRCode.toDataURL(table.qr_code_url, { width: 600, margin: 1 })
      cards.push(`<section><h1>Table ${escapeHtml(String(table.table_number))}</h1><img src="${image}"><p>Scannez pour commander</p></section>`)
    }
    const name = escapeHtml(establishment.value?.name || '')
    win.document.write(`<!doctype html><title>QR ${name}</title><style>body{margin:0;font-family:sans-serif;display:grid;grid-template-columns:1fr 1fr}section{text-align:center;padding:13px;break-inside:avoid}img{width:6cm;height:6cm}h1{margin:0}</style><body>${cards.join('')}</body>`)
    win.document.close()
    win.onafterprint = () => win.close()
    setTimeout(() => win.print(), 300)
  } catch (error) {
    console.error('Impression des QR codes :', error)
    win.close()
    showToast.error('Erreur', 'Impossible de préparer les QR codes')
  } finally {
    printing.value = false
  }
}

onMounted(loadTables)
</script>
