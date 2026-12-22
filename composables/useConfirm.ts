import { ref } from 'vue'

interface ConfirmRequest {
  title: string
  action: string
  text?: string
  resolve: (confirmed: boolean) => void
}

/** Demande affichée par ConfirmSheet (une seule à la fois, dans app.vue) */
export const confirmRequest = ref<ConfirmRequest | null>(null)

/** Remplace window.confirm : `if (!(await askConfirm('Supprimer ce produit ?', 'Supprimer'))) return` */
export const askConfirm = (title: string, action: string, text?: string) =>
  new Promise<boolean>((resolve) => {
    confirmRequest.value?.resolve(false)
    confirmRequest.value = { title, action, text, resolve }
  })

export const answerConfirm = (confirmed: boolean) => {
  confirmRequest.value?.resolve(confirmed)
  confirmRequest.value = null
}
