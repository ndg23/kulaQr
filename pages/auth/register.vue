<template>
  <div class="min-h-screen bg-white flex items-start sm:items-center justify-center p-4 sm:p-6 overflow-y-auto">
    <div class="w-full max-w-[400px] py-4 sm:py-0">
      <div class="space-y-6 sm:space-y-8">
        <h1 class="text-[27px] sm:text-[31px] font-black tracking-tight text-gray-900 leading-tight">
          Créer votre compte
        </h1>

        <form @submit.prevent="handleRegister" class="space-y-4 sm:space-y-5">
            <FloatLabelInput id="restaurantName" v-model="form.restaurantName" label="Nom de l'établissement"
              :error="errors.restaurantName" :show-char-count="false" pill required />

            <FloatLabelSelect id="type" v-model="form.type" label="Type d'établissement" :error="errors.type" pill
              required>
              <option value="" disabled>Sélectionnez un type</option>
              <option v-for="type in establishmentTypes" :key="type.id" :value="type.id">
                {{ type.name }}
              </option>
            </FloatLabelSelect>

            <FloatLabelInput id="fullName" v-model="form.fullName" label="Nom complet" autocomplete="name"
              :error="errors.fullName" :show-char-count="false" pill required />

            <!-- Phone Number -->
            <div class="flex gap-2">
              <select v-model="form.countryCode" aria-label="Indicatif"
                class="w-28 h-16 px-4 bg-white border border-gray-200 rounded-full text-base focus:outline-none focus:border-gray-900 focus:ring-0 transition-colors">
                <option value="+221">🇸🇳 +221</option>
                <option value="+242">🇨🇬 +242</option>
                <option value="+241">🇬🇦 +241</option>
                <option value="+243">🇨🇩 +243</option>
                <option value="+225">🇨🇮 +225</option>
                <option value="+229">🇧🇯 +229</option>
              </select>
              <div class="flex-1 min-w-0">
                <FloatLabelInput id="phone" v-model="form.phone" type="tel" label="Téléphone" autocomplete="tel-national"
                  :error="errors.phone" :show-char-count="false" pill required />
              </div>
            </div>

            <template v-if="!fromGoogle">
            <FloatLabelInput id="email" v-model="form.email" type="email" label="Email" autocomplete="email"
              :error="errors.email" :show-char-count="false" pill required />

            <FloatLabelInput id="password" v-model="form.password" :type="showPassword ? 'text' : 'password'"
              label="Mot de passe" autocomplete="new-password" minlength="6" :error="errors.password"
              :show-char-count="false" pill required>
              <template #trailing>
                <button type="button" :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                  class="w-10 h-10 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                  @click="showPassword = !showPassword">
                  <Eye v-if="showPassword" class="w-5 h-5" />
                  <EyeOff v-else class="w-5 h-5" />
                </button>
              </template>
            </FloatLabelInput>

            </template>

            <button type="submit"
              class="w-full h-14 bg-gray-900 text-white rounded-full text-[17px] font-bold hover:bg-gray-800 active:scale-[0.97] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
              :disabled="loading">
              <Loader2 v-if="loading" class="w-5 h-5 animate-spin" />
              <span>{{ loading ? 'Création...' : 'Créer mon compte' }}</span>
            </button>
          </form>

          <!-- Divider -->
          <div v-if="!fromGoogle" class="relative my-1">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-gray-200"></div>
            </div>
            <div class="relative flex justify-center">
              <span class="px-2 bg-white text-[14px] sm:text-[15px] text-gray-500">ou</span>
            </div>
          </div>

          <!-- Google Sign Up -->
          <button v-if="!fromGoogle" @click="signInWithGoogle" type="button"
            class="w-full h-14 bg-white border border-gray-200 rounded-full text-[15px] font-bold flex items-center justify-center hover:bg-gray-50 active:scale-[0.97] transition-all duration-200">
            <svg class="w-[18px] h-[18px] mr-2" viewBox="0 0 24 24">
              <path fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
              <path fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span class="text-gray-900">
              Continuer avec Google
            </span>
          </button>

          <p class="pt-4 sm:pt-5 border-t border-gray-200 text-[14px] sm:text-[15px] text-gray-600">
            Vous avez déjà un compte ?
            <NuxtLink to="/auth/login" class="text-gray-900 underline font-bold ml-1">Se connecter</NuxtLink>
          </p>
      </div>

      <!-- Footer -->
      <div class="mt-6 sm:mt-8 text-center">
        <p class="text-[11px] sm:text-xs text-gray-500 leading-relaxed">
          En continuant, vous acceptez nos
          <NuxtLink to="/legal/terms" class="text-gray-600 hover:underline">Conditions
          </NuxtLink>
          et notre
          <NuxtLink to="/legal/privacy" class="text-gray-600 hover:underline">Politique de confidentialité</NuxtLink>
        </p>
      </div>
    </div>

  </div>
</template>
<script setup lang="ts">
import { ref, reactive } from 'vue'
import { Eye, EyeOff, Loader2 } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useSupabaseWrapper } from '~/composables/useSupabase'
import { useCustomToast } from '~/composables/useToast'

const showPassword = ref(false)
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
const router = useRouter()
const { showToast } = useCustomToast()

const { data: establishmentTypes } = await supabase
  .from('establishment_types')
  .select('*')
  .eq('is_active', true)
  .order('name')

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
          is_active: false, // Compte inactif par défaut (activé par admin)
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
        is_active: false, // Établissement inactif par défaut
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

    // Déconnexion immédiate pour empêcher l'accès
    await supabase.auth.signOut()

    // Afficher le message de succès et rediriger vers la page de confirmation
    showToast.success('Compte créé !', 'Votre compte a été créé avec succès')
    navigateTo('/auth/pending-activation?name=' + encodeURIComponent(form.fullName) + '&email=' + encodeURIComponent(form.email))
    return
  } catch (err) {
    console.error('❌ Erreur inscription:', err)
    errors.restaurantName = 'Une erreur inattendue est survenue'
  } finally {
    loading.value = false
  }
}

const signInWithGoogle = async () => {
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`
      }
    })
    if (error) throw error
  } catch (error) {
    errors.email = 'Erreur de connexion avec Google'
  }
}

definePageMeta({
  layout: 'auth'
})

</script>

<style scoped>
/* Uber-inspired impactful styles */
select option {
  color: #111827;
}

/* Remove spinner from number inputs */
input[type="tel"]::-webkit-inner-spin-button,
input[type="tel"]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

input[type="tel"] {
  appearance: textfield;
  -moz-appearance: textfield;
}

/* Smooth transitions */
* {
  -webkit-tap-highlight-color: transparent;
}

/* Custom fade-in animation */
@keyframes fade-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.animate-fade-in {
  animation: fade-in 0.3s ease-out;
}

/* Enhanced focus styles */
input:focus,
select:focus {
  outline: none;
}

/* Button press effect */
button:active:not(:disabled) {
  transform: scale(0.98);
}

/* Gradient background animation */
@keyframes gradient {
  0% {
    background-position: 0% 50%;
  }

  50% {
    background-position: 100% 50%;
  }

  100% {
    background-position: 0% 50%;
  }
}
</style>