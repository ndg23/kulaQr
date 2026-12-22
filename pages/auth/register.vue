<template>
  <AuthScreen headline="Votre menu, en un scan." text="7 jours d'essai. Votre carte en ligne, vos commandes en direct." title="Créer votre compte">
    <AuthNotice v-if="error" error>{{ error }}</AuthNotice>

    <AuthGoogleButton v-if="!fromGoogle" @error="error = $event" />

    <form class="space-y-[13px]" novalidate @submit.prevent="handleRegister">
      <AuthField id="restaurantName" v-model="form.restaurantName" label="Nom de l'établissement" autocomplete="organization" :error="errors.restaurantName" required />
      <AuthField id="type" v-model="form.type" label="Type d'établissement" :options="typeOptions" :error="errors.type" required />
      <AuthField id="fullName" v-model="form.fullName" label="Votre nom complet" autocomplete="name" :error="errors.fullName" required />
      <div class="flex gap-2">
        <AuthField id="countryCode" v-model="form.countryCode" label="Pays" :options="countryOptions" class="w-[9.5rem] flex-shrink-0" />
        <AuthField id="phone" v-model="form.phone" type="tel" label="Téléphone" autocomplete="tel-national" :error="errors.phone" class="flex-1 min-w-0" required />
      </div>
      <template v-if="!fromGoogle">
        <AuthField id="email" v-model="form.email" type="email" label="Adresse email" autocomplete="email" :error="errors.email" required />
        <AuthField id="password" v-model="form.password" type="password" label="Mot de passe (6 caractères minimum)" autocomplete="new-password" :error="errors.password" required />
      </template>
      <AuthSubmit label="Créer mon compte" loading-label="Création..." :loading="loading" />
    </form>

    <p class="mt-[21px] text-center text-gray-600">
      Déjà un compte ?
      <NuxtLink to="/auth/login" class="font-black text-gray-900 underline">Se connecter</NuxtLink>
    </p>
    <p class="mt-[21px] text-center text-xs text-gray-500">
      En continuant, vous acceptez nos
      <NuxtLink to="/legal/terms" class="underline">conditions</NuxtLink>
      et notre
      <NuxtLink to="/legal/privacy" class="underline">politique de confidentialité</NuxtLink>.
    </p>
  </AuthScreen>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import AuthScreen from '~/components/auth/Screen.vue'
import AuthField from '~/components/auth/Field.vue'
import AuthSubmit from '~/components/auth/Submit.vue'
import AuthNotice from '~/components/auth/Notice.vue'
import AuthGoogleButton from '~/components/auth/GoogleButton.vue'
import { useSupabaseWrapper } from '~/composables/useSupabase'
import { useCustomToast } from '~/composables/useToast'

const loading = ref(false)
const error = ref('')

const form = reactive({
  email: '',
  fullName: '',
  password: '',
  restaurantName: '',
  type: null as number | null,
  address: '',
  phone: '',
  countryCode: '+221', // Sénégal par défaut
  latitude: null as number | null,
  longitude: null as number | null,
})

const errors = reactive({
  email: '',
  fullName: '',
  password: '',
  restaurantName: '',
  type: '',
  address: '',
  phone: '',
})

const { client: supabase } = useSupabaseWrapper()
const { showToast } = useCustomToast()

const { data: establishmentTypes } = await supabase
  .from('establishment_types')
  .select('*')
  .eq('is_active', true)
  .order('name')

const typeOptions = [
  { value: null, label: 'Choisir', disabled: true },
  ...(establishmentTypes || []).map((type: any) => ({ value: type.id, label: type.name }))
]
const countryOptions = [
  { value: '+221', label: 'SN +221' },
  { value: '+242', label: 'CG +242' },
  { value: '+241', label: 'GA +241' },
  { value: '+243', label: 'CD +243' },
  { value: '+225', label: 'CI +225' },
  { value: '+229', label: 'BJ +229' }
]

const route = useRoute()

const fromGoogle = ref(false)

// Validate phone number
const validatePhone = (phone: string): boolean => {
  // Nettoyer le numéro (retirer les espaces)
  const cleanPhone = phone.replace(/\s/g, '')
  
  // Doit contenir uniquement des chiffres
  if (!/^\d+$/.test(cleanPhone)) {
    return false
  }
  
  // Longueur valide entre 8 et 15 chiffres (standard international)
  const length = cleanPhone.length
  if (length < 8 || length > 15) {
    return false
  }
  
  // Vérifications spécifiques par pays selon l'indicatif sélectionné
  const validations: { [key: string]: number[] } = {
    '+221': [9], // Sénégal: 9 chiffres (ex: 77 123 45 67)
    '+237': [9], // Cameroun: 9 chiffres
    '+242': [9], // Congo-Brazzaville: 9 chiffres
    '+243': [9, 10], // RD Congo: 9-10 chiffres
    '+241': [9], // Gabon: 9 chiffres
    '+225': [10], // Côte d'Ivoire: 10 chiffres
    '+229': [8], // Bénin: 8 chiffres
    '+33': [9], // France: 9 chiffres (sans le 0)
    '+1': [10], // USA/Canada: 10 chiffres
    '+44': [10], // UK: 10 chiffres
  }
  
  const allowedLengths = validations[form.countryCode]
  
  // Si on a des règles spécifiques pour ce pays, les appliquer
  if (allowedLengths) {
    return allowedLengths.includes(length)
  }
  
  // Sinon, accepter 8-15 chiffres (règle générale)
  return true
}

// Get full phone number with country code
const getFullPhoneNumber = (): string => {
  return `${form.countryCode} ${form.phone}`.trim()
}

// Récupérer les données du callback si présentes
onMounted(() => {
  const stepParam = route.query.step
  const dataParam = route.query.data

  if (stepParam === '2' && dataParam) {
    try {
      const userData = JSON.parse(atob(dataParam as string))
      form.email = userData.email
      form.fullName = userData.fullName
      fromGoogle.value = true
    } catch (error) {
      console.error('❌ Erreur décodage données utilisateur:', error)
    }
  }
})

const handleRegister = async () => {
  let hasErrors = false
  Object.keys(errors).forEach(key => { errors[key as keyof typeof errors] = '' })

  if (!form.phone.trim()) {
    errors.phone = 'Le numéro de téléphone est obligatoire'
    hasErrors = true
  } else if (!validatePhone(form.phone)) {
    errors.phone = 'Format invalide. Vérifiez votre numéro'
    hasErrors = true
  }

  if (!form.type) {
    errors.type = 'Veuillez sélectionner un type d\'établissement'
    hasErrors = true
  }

  if (!form.restaurantName || form.restaurantName.trim() === '') {
    errors.restaurantName = 'Le nom de l\'établissement est obligatoire'
    hasErrors = true
  }

  if (!form.fullName || form.fullName.trim() === '') {
    errors.fullName = 'Le nom complet est obligatoire'
    hasErrors = true
  }

  if (!form.email || form.email.trim() === '') {
    errors.email = 'L\'email est obligatoire'
    hasErrors = true
  }

  const { data: { user: currentUser } } = await supabase.auth.getUser()
  const isAlreadyAuthenticated = !!currentUser

  if (!isAlreadyAuthenticated && !fromGoogle.value) {
    if (!form.password || form.password.length < 6) {
      errors.password = 'Le mot de passe doit contenir au moins 6 caractères'
      hasErrors = true
    }
  }

  if (hasErrors) {
    return
  }

  loading.value = true
  error.value = ''

  try {
    let userId = currentUser?.id

    if (!isAlreadyAuthenticated) {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            full_name: form.fullName,
            role: 'owner'
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`
        }
      })

      if (authError) {
        errors.email = authError.message === 'User already registered'
          ? 'Cette adresse email est déjà utilisée'
          : 'Une erreur est survenue lors de l\'inscription'
        return
      }

      if (!authData.user?.id) {
        throw new Error('User ID not found')
      }

      userId = authData.user.id
    }

    const { data: existingUser, error: userCheckError } = await supabase
      .from('users')
      .select('id')
      .eq('id', userId)
      .single()

    if (userCheckError && userCheckError.code === 'PGRST116') {
      const { error: userError } = await supabase
        .from('users')
        .insert({
          id: userId,
          full_name: form.fullName,
          role: 'owner',
          subscription_tier: 'demo', // Demo par défaut (7 jours)
          is_active: true,
          phone: getFullPhoneNumber() || null,
          subscription_ends_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 jours de démo
        })

      if (userError) {
        console.error('❌ Erreur création utilisateur:', userError)
        error.value = 'Une erreur est survenue lors de la création du profil'
        return
      }
    }

    if (existingUser) {
      const { error: phoneError } = await supabase
        .from('users')
        .update({ phone: getFullPhoneNumber() })
        .eq('id', userId)
      if (phoneError) console.error('❌ Erreur enregistrement téléphone:', phoneError)
    }

    const { data: establishment, error: establishmentError } = await supabase
      .from('establishments')
      .insert({
        name: form.restaurantName,
        slug: form.restaurantName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        type_id: form.type,
        user_id: userId,
        created_by: userId,
        is_active: true,
        subscription_type: 'basic',
        address: form.address || null,
        phone: getFullPhoneNumber() || null,
        latitude: form.latitude || null,
        longitude: form.longitude || null
      })
      .select()

    if (establishmentError) {
      console.error('❌ Erreur création établissement:', establishmentError)
      errors.restaurantName = 'Erreur lors de la création de l\'établissement'
      return
    }

    if (!isAlreadyAuthenticated) {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password
      })

      if (signInError) {
        console.error('❌ Erreur de connexion automatique:', signInError)
        navigateTo('/auth/login?registered=true&email=' + encodeURIComponent(form.email))
        return
      }
    }

    showToast.success('Compte créé !', 'Votre essai de 7 jours commence')
    await navigateTo(`/manager/${(establishment as any)[0].id}`)
    return
  } catch (err) {
    console.error('❌ Erreur inscription:', err)
    errors.restaurantName = 'Une erreur inattendue est survenue'
  } finally {
    loading.value = false
  }
}

definePageMeta({
  layout: false
})

</script>
