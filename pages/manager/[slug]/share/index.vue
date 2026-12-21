<template>
  <div class="max-w-[377px] mx-auto text-center">
    <h1 class="text-[34px] leading-tight font-black tracking-tight text-gray-900">Partager le menu</h1>
    <p class="mt-2 text-[17px] text-gray-500">Vos clients scannent et voient la carte.</p>

    <div class="mt-[34px] aspect-square rounded-[34px] bg-gray-100 p-[34px]">
      <img v-if="qrImage" :src="qrImage" :alt="`QR code du menu ${establishment?.name || ''}`" class="w-full h-full rounded-[21px]" />
    </div>
    <p class="mt-[13px] text-sm text-gray-500 break-all">{{ menuLink }}</p>

    <button
      type="button"
      class="mt-[21px] w-full h-[55px] rounded-full bg-gray-900 text-white text-[17px] font-bold inline-flex items-center justify-center gap-2 active:scale-[0.97] transition-transform disabled:opacity-40"
      :disabled="!menuLink"
      @click="shareLink"
    >
      <Share2 class="w-5 h-5" />
      Partager
    </button>

    <div class="mt-[13px] grid grid-cols-2 gap-[13px]">
      <button
        type="button"
        class="h-[55px] rounded-full bg-gray-100 text-gray-900 font-bold inline-flex items-center justify-center gap-2 active:scale-[0.97] transition-transform disabled:opacity-40"
        :disabled="!menuLink"
        @click="copyLink"
      >
        <Copy class="w-5 h-5" />
        Copier
      </button>
      <a
        :href="qrImage || undefined"
        :download="`qr-menu-${establishment?.slug || 'restaurant'}.png`"
        class="h-[55px] rounded-full bg-gray-100 text-gray-900 font-bold inline-flex items-center justify-center gap-2 active:scale-[0.97] transition-transform"
      >
        <Download class="w-5 h-5" />
        Image
      </a>
    </div>

    <NuxtLink
      :to="`/manager/${route.params.slug}/tables`"
      class="mt-[34px] inline-flex items-center gap-1 h-11 px-[21px] rounded-full font-bold text-blue-600"
    >
      Pour commander à table : QR des tables
      <ChevronRight class="w-4 h-4" />
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Share2, Copy, Download, ChevronRight } from 'lucide-vue-next'
import { useEstablishment } from '~/composables/useEstablishment'
import { useCustomToast } from '~/composables/useToast'

definePageMeta({
  layout: 'manager'
})

const route = useRoute()
const { establishment } = useEstablishment()
const { showToast } = useCustomToast()

const origin = ref('')
const qrImage = ref('')
const menuLink = computed(() =>
  origin.value && establishment.value?.slug ? `${origin.value}/menu/${establishment.value.slug}` : ''
)

onMounted(() => { origin.value = window.location.origin })

watch(menuLink, async (link) => {
  if (!link) return
  const QRCode = (await import('qrcode')).default
  qrImage.value = await QRCode.toDataURL(link, { width: 1024, margin: 1 })
}, { immediate: true })

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(menuLink.value)
    showToast.success('Lien copié', 'Vous pouvez le coller où vous voulez')
  } catch {
    showToast.error('Erreur', 'Impossible de copier le lien')
  }
}

const shareLink = async () => {
  if (!navigator.share) return copyLink()
  try {
    await navigator.share({ title: establishment.value?.name, url: menuLink.value })
  } catch (err: any) {
    if (err?.name !== 'AbortError') copyLink()
  }
}
</script>
