import { useEffect, useState } from 'react'
import {
  Bike,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useCart } from '../context/CartContext'
import {
  buildWhatsAppOrderUrl,
  formatPrice,
  getContrastColor,
} from '../utils/whatsapp'

const PAYMENT_METHODS = ['Pago Móvil', 'Zelle', 'Efectivo', 'Binance']

export function CartDrawer({ isOpen, onClose }) {
  const { theme, store, shapeClasses } = useTheme()
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart()

  const [deliveryType, setDeliveryType] = useState('delivery')
  const [customerName, setCustomerName] = useState('')
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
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
  }, [isOpen, onClose])

  if (!isOpen) return null

  const isDelivery = deliveryType === 'delivery'
  const deliveryFee = isDelivery ? Number(store.deliveryFee || 0) : 0
  const total = subtotal + deliveryFee
  const primaryText = getContrastColor(theme.primaryColor)

  const handleCheckout = (e) => {
    e.preventDefault()
    if (!items.length) return

    if (!customerName.trim()) {
      setError('Por favor ingresa tu nombre para identificar el pedido.')
      return
    }
    if (isDelivery && !address.trim()) {
      setError('Por favor ingresa la dirección o referencia de entrega.')
      return
    }

    setError('')
    const url = buildWhatsAppOrderUrl({
      whatsappNumber: store.whatsappNumber,
      storeName: store.name,
      items,
      deliveryType,
      customerName,
      address,
      paymentMethod,
      subtotal,
      deliveryFee,
    })

    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div
        className={`w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl animate-sheet-up ${shapeClasses.modal}`}
        style={{ backgroundColor: theme.bgColor, color: theme.textColor }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b border-black/8 flex items-center justify-between"
          style={{ backgroundColor: theme.cardBgColor }}
        >
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" style={{ color: theme.primaryColor }} />
            <h2
              id="cart-drawer-title"
              className="font-editorial text-xl font-bold"
            >
              Tu Pedido
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-medium opacity-60 hover:opacity-100 px-2 py-1 cursor-pointer"
              >
                Vaciar
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="h-8 w-8 rounded-full flex items-center justify-center border border-black/10 cursor-pointer"
              aria-label="Cerrar carrito"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Empty State */}
        {items.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div
              className="h-14 w-14 mx-auto rounded-full flex items-center justify-center border border-black/8"
              style={{ backgroundColor: theme.cardBgColor }}
            >
              <ShoppingBag className="h-6 w-6 opacity-40" />
            </div>
            <p className="font-editorial text-lg font-bold">
              Tu pedido está vacío
            </p>
            <p className="text-sm opacity-65">
              Explora el menú y agrega tus platos favoritos para ordenar por
              WhatsApp.
            </p>
            <button
              type="button"
              onClick={onClose}
              className={`mt-2 px-5 py-2.5 text-sm font-semibold cursor-pointer ${shapeClasses.button}`}
              style={{
                backgroundColor: theme.primaryColor,
                color: primaryText,
              }}
            >
              Volver al menú
            </button>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="flex flex-col flex-1 min-h-0">
            <div className="overflow-y-auto flex-1 p-5 space-y-5">
              {/* Cart Items */}
              <div className="space-y-2.5">
                {items.map((item) => (
                  <div
                    key={item.key}
                    className={`p-3 border border-black/8 flex gap-3 ${shapeClasses.card}`}
                    style={{ backgroundColor: theme.cardBgColor }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className={`h-16 w-16 shrink-0 object-cover bg-black/5 ${shapeClasses.imageCompact}`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold leading-snug">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          className="p-1 opacity-45 hover:opacity-100 cursor-pointer shrink-0"
                          aria-label={`Eliminar ${item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {item.extras?.length > 0 && (
                        <p className="mt-0.5 text-xs opacity-65 leading-snug">
                          + {item.extras.map((ex) => ex.name).join(', ')}
                        </p>
                      )}
                      {item.notes && (
                        <p className="mt-0.5 text-xs italic opacity-60 leading-snug">
                          “{item.notes}”
                        </p>
                      )}

                      <div className="mt-2 flex items-center justify-between">
                        <span
                          className="text-sm font-bold tabular-nums"
                          style={{ color: theme.primaryColor }}
                        >
                          {formatPrice(item.unitPrice * item.quantity)}
                        </span>

                        <div
                          className={`inline-flex items-center border border-black/10 ${shapeClasses.button}`}
                          style={{ backgroundColor: theme.bgColor }}
                        >
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, -1)}
                            className="h-7 w-7 flex items-center justify-center cursor-pointer"
                            aria-label="Restar unidad"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, 1)}
                            className="h-7 w-7 flex items-center justify-center cursor-pointer"
                            aria-label="Sumar unidad"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery vs Pickup */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-2">
                  Modalidad de entrega
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: 'delivery', label: 'Delivery', icon: Bike },
                    { id: 'pickup', label: 'Retiro en tienda', icon: Store },
                  ].map((option) => {
                    const Icon = option.icon
                    const active = deliveryType === option.id
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setDeliveryType(option.id)
                          setError('')
                        }}
                        className={`flex items-center justify-center gap-2 py-2.5 px-3 text-sm font-semibold border transition-all cursor-pointer ${shapeClasses.button}`}
                        style={
                          active
                            ? {
                                backgroundColor: theme.primaryColor,
                                color: primaryText,
                                borderColor: theme.primaryColor,
                              }
                            : {
                                backgroundColor: theme.cardBgColor,
                                color: theme.textColor,
                                borderColor: 'rgba(0,0,0,0.1)',
                              }
                        }
                      >
                        <Icon className="h-4 w-4" />
                        <span>{option.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Customer details */}
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider opacity-60">
                  Tus datos
                </p>

                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-semibold mb-1"
                  >
                    Nombre y apellido *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value)
                      if (error) setError('')
                    }}
                    placeholder="Ej. María Fernanda López"
                    className={`w-full px-3.5 py-2.5 text-sm border border-black/12 outline-none focus:ring-2 ${
                      theme.cardShape === 'square' ? 'rounded-none' : 'rounded-xl'
                    }`}
                    style={{
                      backgroundColor: theme.cardBgColor,
                      color: theme.textColor,
                      '--tw-ring-color': theme.primaryColor,
                    }}
                  />
                </div>

                {isDelivery && (
                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="block text-xs font-semibold mb-1"
                    >
                      Dirección de entrega y referencia *
                    </label>
                    <textarea
                      id="checkout-address"
                      rows={2}
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value)
                        if (error) setError('')
                      }}
                      placeholder="Ej. Urb. Los Palos Grandes, Av. 3, Edif. Ávila, Apto 4B"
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
                )}
              </div>

              {/* Payment Method */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-2">
                  Método de pago
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {PAYMENT_METHODS.map((method) => {
                    const active = paymentMethod === method
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2.5 px-3 text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${shapeClasses.button}`}
                        style={
                          active
                            ? {
                                backgroundColor: theme.primaryColor,
                                color: primaryText,
                                borderColor: theme.primaryColor,
                              }
                            : {
                                backgroundColor: theme.cardBgColor,
                                color: theme.textColor,
                                borderColor: 'rgba(0,0,0,0.1)',
                              }
                        }
                      >
                        {method}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Totals summary */}
              <div
                className={`p-4 border border-black/8 space-y-1.5 text-sm ${shapeClasses.card}`}
                style={{ backgroundColor: theme.cardBgColor }}
              >
                <div className="flex justify-between opacity-75">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                {isDelivery && (
                  <div className="flex justify-between opacity-75">
                    <span>Delivery</span>
                    <span className="tabular-nums">
                      {deliveryFee > 0 ? formatPrice(deliveryFee) : 'Gratis'}
                    </span>
                  </div>
                )}
                <div className="pt-2 mt-1 border-t border-black/8 flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span
                    className="tabular-nums"
                    style={{ color: theme.primaryColor }}
                  >
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              {error && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                  {error}
                </p>
              )}
            </div>

            {/* Sticky WhatsApp Submit Button */}
            <div
              className="p-4 border-t border-black/8"
              style={{ backgroundColor: theme.cardBgColor }}
            >
              <button
                type="submit"
                className={`w-full py-3.5 px-4 font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-[0.98] cursor-pointer ${shapeClasses.button}`}
                style={{
                  backgroundColor: '#16A34A',
                  color: '#FFFFFF',
                }}
              >
                <MessageCircle className="h-5 w-5" />
                <span>Enviar pedido por WhatsApp · {formatPrice(total)}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
