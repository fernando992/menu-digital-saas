export function formatPrice(amount) {
  return `$${Number(amount || 0).toFixed(2)}`
}

/**
 * Computes a legible foreground color (#FFFFFF or #1C1917) for a given hex color.
 */
export function getContrastColor(hex) {
  if (!hex || typeof hex !== 'string') return '#FFFFFF'
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return '#FFFFFF'
  const r = parseInt(clean.substring(0, 2), 16)
  const g = parseInt(clean.substring(2, 4), 16)
  const b = parseInt(clean.substring(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.62 ? '#1C1917' : '#FFFFFF'
}

export function buildWhatsAppOrderUrl({
  whatsappNumber,
  storeName,
  items,
  deliveryType,
  customerName,
  address,
  paymentMethod,
  subtotal,
  deliveryFee,
}) {
  const isDelivery = deliveryType === 'delivery'
  const appliedFee = isDelivery ? Number(deliveryFee || 0) : 0
  const total = subtotal + appliedFee

  const lines = [
    `*Nuevo pedido — ${storeName}*`,
    `────────────────────`,
    ...items.flatMap((item) => {
      const itemTotal = formatPrice(item.unitPrice * item.quantity)
      const block = [`*${item.quantity}x ${item.name}* — ${itemTotal}`]
      if (item.extras?.length) {
        const extrasText = item.extras
          .map((ex) => `${ex.name}${ex.price > 0 ? ` (+${formatPrice(ex.price)})` : ''}`)
          .join(', ')
        block.push(`   + Extras: ${extrasText}`)
      }
      if (item.notes) {
        block.push(`   Nota: "${item.notes}"`)
      }
      return block
    }),
    `────────────────────`,
    `Subtotal: ${formatPrice(subtotal)}`,
  ]

  if (isDelivery) {
    lines.push(
      `Delivery: ${appliedFee > 0 ? formatPrice(appliedFee) : 'Gratis'}`,
    )
  }

  lines.push(`*Total a pagar: ${formatPrice(total)}*`)
  lines.push(``)
  lines.push(`*Datos del pedido*`)
  lines.push(`• Modalidad: ${isDelivery ? 'Delivery' : 'Retiro en tienda'}`)
  lines.push(`• Nombre: ${customerName.trim()}`)
  if (isDelivery && address.trim()) {
    lines.push(`• Dirección: ${address.trim()}`)
  }
  lines.push(`• Método de pago: ${paymentMethod}`)

  const cleanNumber = String(whatsappNumber || '').replace(/\D/g, '')
  const encodedText = encodeURIComponent(lines.join('\n'))
  return `https://wa.me/${cleanNumber}?text=${encodedText}`
}
