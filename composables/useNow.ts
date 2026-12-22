import { ref, onMounted, onUnmounted } from 'vue'

/** Heure courante, rafraîchie toutes les 30 s (temps d'attente affichés) */
export const useNow = () => {
  const now = ref(Date.now())
  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => { timer = setInterval(() => { now.value = Date.now() }, 30000) })
  onUnmounted(() => clearInterval(timer))
  return now
}
