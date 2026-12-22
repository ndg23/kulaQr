<template>
  <AuthScreen headline="Ça arrive à tout le monde." text="Un lien par email et vous revoilà." title="Mot de passe oublié">
    <template v-if="sent">
      <AuthNotice>Si un compte existe pour {{ email }}, un lien vient de partir. Pensez à regarder dans les indésirables.</AuthNotice>
      <p class="mb-[21px] px-1 text-gray-600">Ouvrez ce lien sur cet appareil, dans ce navigateur.</p>
    </template>
    <form v-else class="space-y-[13px]" @submit.prevent="send">
      <AuthNotice v-if="error" error>{{ error }}</AuthNotice>
      <AuthField id="email" v-model="email" type="email" label="Adresse email" autocomplete="email" required />
      <AuthSubmit label="Recevoir le lien" loading-label="Envoi..." :loading="loading" />
    </form>
    <NuxtLink to="/auth/login" class="mt-[13px] h-[55px] flex items-center justify-center rounded-full font-bold text-gray-900 hover:bg-gray-100">Retour à la connexion</NuxtLink>
  </AuthScreen>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import AuthScreen from '~/components/auth/Screen.vue'
import AuthField from '~/components/auth/Field.vue'
import AuthSubmit from '~/components/auth/Submit.vue'
import AuthNotice from '~/components/auth/Notice.vue'

definePageMeta({ layout: false })

const supabase = useSupabaseClient()
const email = ref('')
const loading = ref(false)
const sent = ref(false)
const error = ref('')

const send = async () => {
  loading.value = true
  error.value = ''
  const { error: sendError } = await supabase.auth.resetPasswordForEmail(email.value.trim(), {
    redirectTo: `${window.location.origin}/auth/reset-password`
  })
  loading.value = false
  if (sendError) {
    console.error('Mot de passe oublié :', sendError)
    error.value = sendError.status === 429
      ? 'Trop de demandes. Réessayez dans quelques minutes.'
      : "Le lien n'a pas pu être envoyé. Réessayez."
    return
  }
  sent.value = true
}
</script>
