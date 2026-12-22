import {
  Home,
  BookOpen,
  List,
  QrCode,
  Clock,
  Users,
  Settings,
  Share2,
  Activity,
  LifeBuoy,
  MoreHorizontal
} from 'lucide-vue-next'
import type { Tone } from '~/utils/palette'

export interface ManagerPage {
  name: string
  /** Suffixe après /manager/<id> ('' = accueil) */
  suffix: string
  icon: any
  tone: Tone
  /** Entrée de menu dont dépend la page ; absent = la page est elle-même dans le menu */
  parent?: string
  /** Description affichée dans la page « Plus » */
  hint?: string
}

// Table unique des pages : menu, page « Plus », icône et couleur des en-têtes.
// Même logique de couleurs que le back-office admin.
export const MANAGER_PAGES: ManagerPage[] = [
  { name: 'Tableau', suffix: '', icon: Home, tone: 'yellow' },
  { name: 'Commandes', suffix: '/orders', icon: Clock, tone: 'orange' },
  { name: 'Menu', suffix: '/menu', icon: BookOpen, tone: 'blue' },
  { name: 'Catégories', suffix: '/categories', icon: List, tone: 'violet', parent: '/menu' },
  { name: 'QR & tables', suffix: '/tables', icon: QrCode, tone: 'pink' },
  { name: 'Plus', suffix: '/more', icon: MoreHorizontal, tone: 'black' },
  { name: 'Personnel', suffix: '/staff', icon: Users, tone: 'green', parent: '/more', hint: 'Équipe, accès et codes PIN' },
  { name: 'Partage', suffix: '/share', icon: Share2, tone: 'pink', parent: '/more', hint: 'Diffuser le lien de votre menu' },
  { name: 'Paramètres', suffix: '/settings', icon: Settings, tone: 'black', parent: '/more', hint: 'Établissement et profil' },
  { name: 'Activité', suffix: '/activity-logs', icon: Activity, tone: 'black', parent: '/more', hint: 'Historique des actions' },
  { name: 'Support QR', suffix: '/qr-support', icon: LifeBuoy, tone: 'pink', parent: '/more', hint: 'Demander des supports imprimés' }
]

export const MANAGER_TABS = MANAGER_PAGES.filter(page => !page.parent)
export const MANAGER_MORE = MANAGER_PAGES.filter(page => page.parent === '/more')

/** Page correspondant à une URL, sous-pages comprises (accueil par défaut) */
export const managerPageForPath = (base: string, path: string): ManagerPage =>
  MANAGER_PAGES.find(({ suffix }) =>
    suffix && (path === base + suffix || path.startsWith(`${base}${suffix}/`))
  ) || MANAGER_PAGES[0]

export const isManagerTabActive = (tab: ManagerPage, base: string, path: string) => {
  const page = managerPageForPath(base, path)
  return (page.parent ?? page.suffix) === tab.suffix
}
