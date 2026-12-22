<template>
  <div class="min-h-dvh bg-white lg:grid lg:grid-cols-2">
    <section
      class="px-[21px] pt-[21px] lg:p-[55px] text-gray-900 flex flex-col lg:justify-between lg:sticky lg:top-0 lg:h-dvh"
    >
      <NuxtLink to="/" class="inline-flex items-center gap-[13px] w-fit">
        <img src="~/assets/icon/logo.png" alt="" class="w-11 h-11 lg:w-[55px] lg:h-[55px] rounded-full object-cover" />
        <span class="text-[21px] font-black">Kula Qr</span>
      </NuxtLink>
      <h1 class="mt-[34px] lg:mt-0 text-[48px] sm:text-[55px] lg:text-[72px] xl:text-[89px] leading-[0.95] font-black tracking-tighter">{{ headline.replace(/\.$/, '') }}<span class="text-kula-500">.</span></h1>
      <p class="hidden lg:block text-[21px] font-bold text-gray-500">{{ text }}</p>
    </section>

    <main class="flex items-center justify-center px-[21px] py-[34px]">
      <div class="w-full max-w-[400px]">
        <h2 v-if="title" class="mb-[21px] text-[28px] lg:text-[34px] leading-tight font-black tracking-tight text-gray-900">{{ title }}</h2>
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
// Modèle commun des pages de connexion et d'inscription
defineProps<{ headline: string, text: string, title?: string }>()
</script>
