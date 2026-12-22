const STAFF_ROLES: Record<string, string> = {
  manager: 'Manager',
  staff: 'Personnel',
  waiter: 'Serveur',
  cashier: 'Caissier',
  kitchen: 'Cuisine',
  admin: 'Administrateur'
}

export const staffRoleName = (role: string) => STAFF_ROLES[role] || role
