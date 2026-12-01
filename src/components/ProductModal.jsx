import { useEffect, useState } from 'react'
import { Check, Minus, Plus, X } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useCart } from '../context/CartContext'
import { formatPrice, getContrastColor } from '../utils/whatsapp'

export function ProductModal({ product, onClose }) {
  const { theme, shapeClasses } = useTheme()
  const { addItem } = useCart()

  const [selectedExtraIds, setSelectedExtraIds] = useState([])
  const [notes, setNotes] = useState('')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (!product) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [product, onClose])

  if (!product) return null

  const extrasList = product.extras || []
  const selectedExtras = extrasList.filter(
    (ex) => ex.available !== false && selectedExtraIds.includes(ex.id),
  )
  const extrasTotal = selectedExtras.reduce((sum, ex) => sum + ex.price, 0)
  const unitPrice = product.price + extrasTotal
  const lineTotal = unitPrice * quantity
  const primaryText = getContrastColor(theme.primaryColor)

  const toggleExtra = (extra) => {
    if (extra.available === false) return
    setSelectedExtraIds((prev) =>
      prev.includes(extra.id)
        ? prev.filter((item) => item !== extra.id)
        : [...prev, extra.id],
    )
  }

  const handleAdd = () => {
    addItem({
      product,
      extras: selectedExtras,
      notes,
      quantity,
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div
        className={`w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl animate-sheet-up ${shapeClasses.modal}`}
        style={{ backgroundColor: theme.bgColor, color: theme.textColor }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1">
          {/* Hero photo */}
          <div className="relative h-56 sm:h-64 w-full bg-black/5">
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3.5 right-3.5 h-9 w-9 rounded-full flex items-center justify-center shadow-md border border-black/10 cursor-pointer transition-transform active:scale-95"
              style={{
                backgroundColor: theme.cardBgColor,
                color: theme.textColor,
              }}
              aria-label="Cerrar"
            >
              <X className="h-5 w-5" />
            </button>
            {product.badge && (
              <span
                className={`absolute bottom-3 left-4 px-2.5 py-1 text-xs font-semibold shadow-sm ${shapeClasses.badge}`}
                style={{
                  backgroundColor: theme.cardBgColor,
                  color: theme.textColor,
                }}
              >
                {product.badge}
              </span>
            )}
          </div>

          <div className="p-5 space-y-5">
            {/* Title & description */}
            <div>
              <div className="flex items-start justify-between gap-3">
                <h2
                  id="product-modal-title"
                  className="font-editorial text-xl sm:text-2xl font-bold leading-snug"
                >
                  {product.name}
                </h2>
                <span
                  className="text-lg font-bold shrink-0"
                  style={{ color: theme.primaryColor }}
                >
                  {formatPrice(product.price)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed opacity-75">
                {product.description}
              </p>
            </div>

            {/* Extras / Adicionales */}
            {extrasList.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-sm font-bold tracking-tight">
                    Extras y adicionales
                  </h3>
                  <span className="text-xs opacity-55">Opcional</span>
                </div>

                <div
                  className={`divide-y divide-black/6 border border-black/8 overflow-hidden ${shapeClasses.card}`}
                  style={{ backgroundColor: theme.cardBgColor }}
                >
                  {extrasList.map((extra) => {
                    const isSoldOut = extra.available === false
                    const checked =
                      !isSoldOut && selectedExtraIds.includes(extra.id)
                    return (
                      <label
                        key={extra.id}
                        aria-disabled={isSoldOut}
                        className={`flex items-center justify-between gap-3 px-3.5 py-3 select-none transition-colors ${
                          isSoldOut
                            ? 'opacity-55 grayscale cursor-not-allowed bg-black/[0.025]'
                            : 'cursor-pointer hover:bg-black/[0.02]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={isSoldOut}
                            onChange={() => toggleExtra(extra)}
                            className="sr-only"
                          />
                          <span
                            className={`h-5 w-5 shrink-0 flex items-center justify-center border transition-colors ${
                              theme.cardShape === 'square'
                                ? 'rounded-none'
                                : 'rounded-md'
                            }`}
                            style={
                              checked
                                ? {
                                    backgroundColor: theme.primaryColor,
                                    borderColor: theme.primaryColor,
                                    color: primaryText,
                                  }
                                : {
                                    borderColor: 'rgba(0,0,0,0.22)',
                                    backgroundColor: isSoldOut
                                      ? 'rgba(0,0,0,0.06)'
                                      : 'transparent',
                                  }
                            }
                          >
                            {checked && (
                              <Check className="h-3.5 w-3.5 stroke-[3]" />
                            )}
                          </span>
                          <span
                            className={`text-sm font-medium truncate ${
                              isSoldOut ? 'line-through' : ''
                            }`}
                          >
                            {extra.name}
                          </span>
                        </div>

                        {isSoldOut ? (
                          <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-700 text-[10px] font-bold uppercase tracking-wide shrink-0">
                            Agotado
                          </span>
                        ) : (
                          <span
                            className="text-xs font-semibold shrink-0"
                            style={{
                              color:
                                extra.price > 0
                                  ? theme.primaryColor
                                  : theme.textColor,
                              opacity: extra.price > 0 ? 1 : 0.55,
                            }}
                          >
                            {extra.price > 0
                              ? `+${formatPrice(extra.price)}`
                              : 'Sin costo'}
                          </span>
                        )}
                      </label>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Notes */}
            <div>
              <label
                htmlFor="product-notes"
                className="block text-sm font-bold tracking-tight mb-2"
              >
                Notas para cocina
              </label>
              <textarea
                id="product-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Sin cebolla, salsa aparte, término medio..."
                className={`w-full px-3.5 py-2.5 text-sm border border-black/12 outline-none resize-none focus:ring-2 ${
                  theme.cardShape === 'square' ? 'rounded-none' : 'rounded-xl'
                }`}
                style={{
                  backgroundColor: theme.cardBgColor,
                  color: theme.textColor,
                  '--tw-ring-color': theme.primaryColor,
                }}
              />
            </div>
          </div>
        </div>

        {/* Sticky bottom footer: quantity + CTA */}
        <div
          className="p-4 border-t border-black/8 flex items-center gap-3"
          style={{ backgroundColor: theme.cardBgColor }}
        >
          <div
            className={`inline-flex items-center border border-black/12 shrink-0 ${shapeClasses.button}`}
            style={{ backgroundColor: theme.bgColor }}
          >
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="h-11 w-10 flex items-center justify-center cursor-pointer disabled:opacity-35"
              disabled={quantity <= 1}
              aria-label="Disminuir cantidad"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-7 text-center text-sm font-bold tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="h-11 w-10 flex items-center justify-center cursor-pointer"
              aria-label="Aumentar cantidad"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`flex-1 h-11 px-4 font-semibold text-sm flex items-center justify-between gap-2 shadow-sm transition-transform active:scale-[0.98] cursor-pointer ${shapeClasses.button}`}
            style={{
              backgroundColor: theme.primaryColor,
              color: primaryText,
            }}
          >
            <span>Agregar al pedido</span>
            <span className="font-bold tabular-nums">
              {formatPrice(lineTotal)}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
