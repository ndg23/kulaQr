import { encodeTableHashids } from '~/utils/secure-encoding'

/**
 * Adresse du menu d'une table, contenue dans son QR code (numéro encodé).
 * Toujours calculée : chaque table a son QR dès sa création, et il suit son numéro.
 */
export const tableMenuUrl = (establishmentId: string, tableNumber: string | number): string =>
  `${window.location.origin}/qr/${establishmentId}?q=${encodeTableHashids(parseInt(String(tableNumber), 10), establishmentId)}`
