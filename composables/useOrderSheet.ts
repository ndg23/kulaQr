import { computed } from 'vue'

/** Volet « Nouvelle commande » : il est dans l'adresse, donc le bouton retour du téléphone le ferme */
export const useOrderSheet = () => {
  const route = useRoute()
  return {
    sheetOpen: computed(() => route.query.commande === 'nouvelle'),
    openSheet: () => navigateTo({ query: { commande: 'nouvelle' } }),
    closeSheet: () => navigateTo({ query: {} }, { replace: true })
  }
}
