<template>
  <AuthScreen headline="Bon retour chez vous." text="Commandes, menu, tables : tout vous attend." title="Connexion">
    <AuthNotice v-if="route.query.registered">
      Compte créé. Un email de confirmation a été envoyé à {{ route.query.email }}
    </AuthNotice>
    <AuthNotice v-if="error" error>{{ error }}</AuthNotice>

    <AuthGoogleButton @error="error = $event" />

    <form class="space-y-[13px]" @submit.prevent="handleLogin">
      <AuthField id="email" v-model="email" type="email" label="Adresse email" autocomplete="email" required />
      <AuthField id="password" v-model="password" type="password" label="Mot de passe" autocomplete="current-password" required />
      <AuthSubmit label="Se connecter" loading-label="Connexion..." :loading="loading" />
    </form>
    <NuxtLink to="/auth/forgot-password" class="mt-2 h-[55px] flex items-center justify-center rounded-full font-bold text-gray-900 hover:bg-gray-100">Mot de passe oublié ?</NuxtLink>

    <div class="mt-[21px] grid gap-2">
      <NuxtLink to="/auth/pin" class="h-[55px] flex items-center justify-center gap-2 rounded-full bg-gray-100 font-black text-gray-900 hover:bg-gray-200">
        <KeyRound class="w-5 h-5" />
        Je suis du personnel
      </NuxtLink>
      <p class="mt-[13px] text-center text-gray-600">
        Pas encore de compte ?
        <NuxtLink to="/auth/register" class="font-black text-gray-900 underline">S'inscrire</NuxtLink>
      </p>
    </div>
  </AuthScreen>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { KeyRound } from 'lucide-vue-next'
import AuthScreen from '~/components/auth/Screen.vue'
import AuthField from '~/components/auth/Field.vue'
import AuthSubmit from '~/components/auth/Submit.vue'
import AuthNotice from '~/components/auth/Notice.vue'
import AuthGoogleButton from '~/components/auth/GoogleButton.vue'

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const supabase = useSupabaseClient()
const route = useRoute()

const handleLogin = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.value,
      password: password.value
    })
    
    if (authError) {
      error.value = authError.message === 'Invalid login credentials'
        ? 'Email ou mot de passe incorrect'
        : 'Une erreur est survenue lors de la connexion'
      return
    }

    // Vérifier si l'utilisateur est actif
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('is_active, full_name, role')
      .eq('id', data.user.id)
      .single()
    
    if (userError || !userData) {
      error.value = 'Erreur lors de la vérification du compte'
      return
    }

    // Si le compte est inactif, déconnecter et rediriger vers la page d'attente
    if (!userData.is_active) {
      await supabase.auth.signOut()
      navigateTo('/auth/pending-activation?name=' + encodeURIComponent(userData.full_name || ''))
      return
    }

    // Un admin n'a pas d'établissement : le rôle vient de la table users (data.user.role vaut 'authenticated')
    if (userData.role === 'admin') {
      navigateTo('/admin')
      return
    }

    // Récupérer l'établissement de l'utilisateur
    const { data: establishment, error: establishmentError } = await supabase
      .from('establishments')
      .select('id, slug')
      .eq('user_id', data.user.id)
      .maybeSingle()

    if (establishmentError) {
      error.value = 'Erreur lors de la récupération des données'
      return
    }

    if (!establishment) {
      error.value = "Aucun établissement trouvé pour cet utilisateur"
      return
    }

    // Rediriger vers le dashboard de l'établissement
    navigateTo(`/manager/${establishment.id}`)
  } catch (err) {
    error.value = 'Une erreur inattendue est survenue'
  } finally {
    loading.value = false
  }
}

// Vérifier si on vient d'une erreur de callback
onMounted(() => {
  if (route.query.error === 'callback') {
    const message = route.query.message 
      ? decodeURIComponent(route.query.message as string) 
      : 'Erreur lors de la connexion avec Google'
    error.value = message
    console.error('❌ Erreur de callback reçue:', message)
  }
})

definePageMeta({
  layout: false
})
</script>
