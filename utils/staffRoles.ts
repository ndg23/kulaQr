const STAFF_ROLES: Record<string, string> = {
  manager: 'Manager',
  staff: 'Personnel',
  waiter: 'Serveur',
  cashier: 'Caissier',
  kitchen: 'Cuisine',
  admin: 'Administrateur'
}

/** La cuisine prépare ; les autres rôles prennent aussi les commandes */
export const canTakeOrders = (role: string) => !!role && role !== 'kitchen'

export const staffRoleName = (role: string) => STAFF_ROLES[role] || role
