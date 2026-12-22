<template>
  <AuthScreen headline="À vous de servir." text="Caisse, salle et cuisine : un identifiant, un code, c'est parti." title="Connexion du personnel">
      <form autocomplete="off" @submit.prevent="login">
        <AuthField
          id="staff-username"
          ref="usernameField"
          v-model="username"
          label="Identifiant"
          autocomplete="off"
          autocapitalize="none"
          spellcheck="false"
          @keydown.enter.prevent="usernameField?.control?.blur()"
        />

        <!-- Code : 4 points, remplis au clavier de l'écran ou à celui de l'ordinateur -->
        <div
          class="my-[27px] flex items-center justify-center gap-[21px]"
          :class="error && 'shake'"
          role="status"
          :aria-label="`Code PIN : ${pin.length} chiffre${pin.length > 1 ? 's' : ''} sur ${PIN_LENGTH}`"
        >
          <span
            v-for="n in PIN_LENGTH"
            :key="n"
            class="w-[21px] h-[21px] rounded-full transition-colors"
            :class="error ? 'bg-red-600' : n <= pin.length ? 'bg-kula-500' : 'bg-gray-200'"
          />
        </div>
        <p class="min-h-6 -mt-2 mb-[13px] text-center font-bold" :class="error ? 'text-red-600' : 'text-gray-500'" :role="error ? 'alert' : undefined">
          {{ error || (username.trim() ? 'Entrez votre code' : 'Entrez votre identifiant, puis votre code') }}
        </p>

        <div class="grid grid-cols-3 gap-[13px] justify-items-center" aria-label="Clavier du code">
          <template v-for="key in KEYS" :key="key">
            <span v-if="key === ''" />
            <button
              v-else
              type="button"
              class="w-[76px] h-[76px] rounded-full bg-gray-100 hover:bg-gray-200 active:bg-kula-500 text-[28px] font-black text-gray-900 flex items-center justify-center select-none touch-manipulation transition-colors disabled:opacity-40"
              :disabled="loading"
              :aria-label="key === 'back' ? 'Effacer' : key"
              @click="press(key)"
            >
              <Delete v-if="key === 'back'" class="w-7 h-7" />
              <template v-else>{{ key }}</template>
            </button>
          </template>
        </div>

        <AuthSubmit class="mt-[27px]" label="Se connecter" loading-label="Connexion..." :loading="loading" :disabled="!ready" />

        <NuxtLink to="/auth/login" class="mt-[13px] h-[55px] flex items-center justify-center rounded-full font-bold text-gray-900 hover:bg-gray-100">
          Je suis le gérant
        </NuxtLink>
      </form>
  </AuthScreen>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Delete } from 'lucide-vue-next'
import AuthScreen from '~/components/auth/Screen.vue'
import AuthField from '~/components/auth/Field.vue'
import AuthSubmit from '~/components/auth/Submit.vue'
import { useSupabaseWrapper } from '~/composables/useSupabase'
import { useCustomToast } from '~/composables/useToast'

definePageMeta({ layout: false })

const PIN_LENGTH = 4
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back']
// Dernier identifiant utilisé sur cet appareil : au prochain service, seul le code est à taper
const LAST_USERNAME = 'staff_last_username'

const { client: supabase } = useSupabaseWrapper()
const { showToast } = useCustomToast()

const username = ref('')
const pin = ref('')
const loading = ref(false)
const error = ref('')
const usernameField = ref(null)

const ready = computed(() => !!username.value.trim() && pin.value.length === PIN_LENGTH)

const press = (key) => {
  if (loading.value) return
  error.value = ''
  if (key === 'back') {
    pin.value = pin.value.slice(0, -1)
    return
  }
  if (pin.value.length >= PIN_LENGTH) return
  pin.value += key
  if (pin.value.length < PIN_LENGTH) return
  // Code complet : on se connecte sans autre geste
  if (username.value.trim()) login()
  else usernameField.value?.control?.focus()
}

const onKeydown = (event) => {
  if (event.target === usernameField.value?.control || event.ctrlKey || event.metaKey || event.altKey) return
  if (/^[0-9]$/.test(event.key)) press(event.key)
  else if (event.key === 'Backspace') press('back')
  else return
  event.preventDefault()
}

const reject = (message) => {
  error.value = message
  pin.value = ''
}

const login = async () => {
  if (!ready.value || loading.value) return
  loading.value = true
  error.value = ''
  const name = username.value.trim()

  try {
    // Vérification côté base (bdd/staff_pin_access.sql) ; sans cette fonction, ancien accès direct à la table staff
    let staffRow = null
    let token = null

    const { data: rpcData, error: rpcErr } = await supabase.rpc('staff_pin_login', {
      p_username: name,
      p_pin: pin.value
    })

    if (rpcErr && (rpcErr.code === 'PGRST202' || rpcErr.code === '42883' || /Could not find the function/i.test(rpcErr.message || ''))) {
      const { data: legacy, error: legacyErr } = await supabase
        .from('staff')
        .select('*')
        .eq('pin', pin.value)
        .eq('username', name)
        .eq('is_active', true)
        .maybeSingle()
      if (legacyErr) throw legacyErr
      staffRow = legacy
        ? { staff_id: legacy.id, username: legacy.username, role: legacy.role, establishment_id: legacy.establishment_id }
        : null
      if (staffRow) {
        await supabase.from('staff').update({ last_login: new Date().toISOString() }).eq('id', legacy.id)
      }
    } else if (rpcErr) {
      throw rpcErr
    } else if (rpcData) {
      staffRow = rpcData
      token = rpcData.token
    }

    if (!staffRow) {
      reject('Identifiant ou code incorrect')
      return
    }

    localStorage.setItem('staff_session', JSON.stringify({
      token,
      staff_id: staffRow.staff_id,
      username: staffRow.username,
      role: staffRow.role,
      establishment_id: staffRow.establishment_id,
      auth_type: 'pin'
    }))
    localStorage.setItem(LAST_USERNAME, staffRow.username)

    showToast.success(`Bienvenue, ${staffRow.username}`)
    await navigateTo('/staff')
  } catch (err) {
    console.error('Connexion du personnel :', err)
    reject('Connexion impossible. Réessayez.')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  username.value = localStorage.getItem(LAST_USERNAME) || ''
  if (!username.value) usernameField.value?.control?.focus()
})
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.shake {
  animation: shake 0.35s ease-in-out;
}
@keyframes shake {
  25% { transform: translateX(-10px); }
  50% { transform: translateX(10px); }
  75% { transform: translateX(-5px); }
}
@media (prefers-reduced-motion: reduce) {
  .shake { animation: none; }
}
</style>
