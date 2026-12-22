<template>
  <AuthScreen headline="On repart à neuf." text="Choisissez un mot de passe que vous retiendrez." title="Nouveau mot de passe">
    <PageState v-if="checking" loading />
    <template v-else-if="!canReset">
      <AuthNotice error>Ce lien n'est plus valable, ou il a été ouvert sur un autre appareil.</AuthNotice>
      <NuxtLink to="/auth/forgot-password" class="h-[68px] flex items-center justify-center rounded-full bg-kula-500 text-black text-[21px] font-black">Demander un autre lien</NuxtLink>
    </template>
    <form v-else class="space-y-[13px]" @submit.prevent="save">
      <AuthNotice v-if="error" error>{{ error }}</AuthNotice>
      <AuthField id="new-password" v-model="password" type="password" label="6 caractères minimum" autocomplete="new-password" minlength="6" required />
      <AuthSubmit label="Enregistrer" loading-label="Enregistrement..." :loading="loading" />
    </form>
  </AuthScreen>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AuthScreen from '~/components/auth/Screen.vue'
import AuthField from '~/components/auth/Field.vue'
import AuthSubmit from '~/components/auth/Submit.vue'
import AuthNotice from '~/components/auth/Notice.vue'
import PageState from '~/components/page/State.vue'
import { useCustomToast } from '~/composables/useToast'

definePageMeta({ layout: false })

const supabase = useSupabaseClient()
const { showToast } = useCustomToast()
const password = ref('')
const loading = ref(false)
const checking = ref(true)
const canReset = ref(false)
const error = ref('')

// Le lien reçu par email ouvre une session (lue dans l'adresse par le client Supabase)
onMounted(async () => {
  const { data: { session } } = await supabase.auth.getSession()
  canReset.value = !!session
  checking.value = false
})

const save = async () => {
  loading.value = true
  error.value = ''
  const { error: updateError } = await supabase.auth.updateUser({ password: password.value })
  if (updateError) {
    loading.value = false
    console.error('Nouveau mot de passe :', updateError)
    error.value = updateError.code === 'same_password'
      ? "Choisissez un mot de passe différent de l'ancien."
      : "Le mot de passe n'a pas pu être enregistré. Réessayez."
    return
  }
  await supabase.auth.signOut()
  showToast.success('Mot de passe modifié', 'Connectez-vous avec le nouveau')
  await navigateTo('/auth/login')
}
</script>
