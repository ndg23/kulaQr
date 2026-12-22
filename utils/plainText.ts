/** Texte sans accents ni majuscules, pour la recherche : « creme » trouve « Crème » */
export const plainText = (text?: string | null) =>
  (text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
