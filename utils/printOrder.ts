import { formatDate, formatPrice } from '~/utils/format'
import { orderItemName, orderRef, orderStatus, orderTable } from '~/utils/orders'

const escapeHtml = (text: unknown) =>
  String(text ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))

/** Imprime le ticket d'une commande. Renvoie false si le navigateur bloque la fenêtre. */
export const printOrder = (order: any): boolean => {
  const win = window.open('', '', 'width=800,height=600')
  if (!win) return false

  const items = (order.items || []).map((item: any) => `
    <div class="row">
      <div><strong>${item.quantity}×</strong> ${escapeHtml(orderItemName(item))}
        ${item.notes ? `<br><small>${escapeHtml(item.notes)}</small>` : ''}</div>
      <div>${formatPrice(item.unit_price * item.quantity)}</div>
    </div>`).join('')

  win.document.write(`<!doctype html><title>Commande ${escapeHtml(orderRef(order.id))}</title>
    <style>
      body { font-family: system-ui, sans-serif; padding: 20px; }
      h1 { margin: 0 0 5px; }
      p { margin: 5px 0; color: #555; }
      .row { display: flex; justify-content: space-between; gap: 20px; padding: 10px 0; border-bottom: 1px solid #ddd; }
      .total { margin-top: 20px; font-size: 20px; font-weight: bold; text-align: right; }
    </style>
    <h1>Table ${escapeHtml(orderTable(order))}</h1>
    <p>Commande ${escapeHtml(orderRef(order.id))} · ${formatDate(order.created_at)} · ${escapeHtml(orderStatus(order.status).label)}</p>
    ${items}
    <div class="total">${formatPrice(order.total_amount)}</div>
    ${order.notes ? `<p><strong>Notes :</strong> ${escapeHtml(order.notes)}</p>` : ''}`)
  win.document.close()
  win.focus()
  win.onafterprint = () => win.close()
  setTimeout(() => win.print(), 300)
  return true
}
