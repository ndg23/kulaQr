<template>
  <AuthScreen headline="Plus qu'une étape." text="Votre compte attend son activation." :title="userName ? `Bonjour ${userName}` : 'Compte en attente'">
    <p class="text-[17px] text-gray-700">
      Notre équipe examine votre demande. Vous recevrez une confirmation dans les <strong class="font-black text-gray-900">24 heures</strong>.
    </p>
    <a href="tel:+221783835597" class="mt-[27px] h-[68px] flex items-center justify-center gap-[13px] rounded-full bg-kula-500 text-black text-[21px] font-black hover:brightness-95">
      <Phone class="w-5 h-5" />
      Nous appeler
    </a>
    <p class="mt-[13px] text-center font-bold text-gray-500">+221 78 383 55 97</p>
    <NuxtLink to="/auth/login" class="mt-[13px] h-[55px] flex items-center justify-center rounded-full font-bold text-gray-900 hover:bg-gray-100">Retour à la connexion</NuxtLink>
  </AuthScreen>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Phone } from 'lucide-vue-next'
import AuthScreen from '~/components/auth/Screen.vue'

definePageMeta({ layout: false })

const route = useRoute()
const userName = computed(() => String(route.query.name || ''))
</script>
