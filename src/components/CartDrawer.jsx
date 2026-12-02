import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Bike,
  Clock,
  Loader2,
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
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  buildWhatsAppOrderUrl,
  formatPrice,
  getContrastColor,
} from '../utils/whatsapp'

const NAME_ALLOWED_REGEX = /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]+$/
const NAME_DISALLOWED_CHARS = /[^a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]/g

const ADDRESS_ALLOWED_REGEX = /^[a-zA-Z0-9áéíóúÁÉÍÓÚüÜñÑ\s.,#\-/]+$/
const ADDRESS_ALPHA_WORDS_REGEX = /[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ]{2,}/g

function validateCustomerName(value) {
  const trimmed = value.trim()
  if (!trimmed || !NAME_ALLOWED_REGEX.test(trimmed)) {
    return 'Ingresa un nombre y apellido válido, solo letras.'
  }
  const realLettersCount = trimmed.replace(/\s+/g, '').length
  if (realLettersCount < 3) {
    return 'Ingresa un nombre y apellido válido, solo letras (mínimo 3 caracteres).'
  }
  return ''
}

function validateDeliveryAddress(value) {
  const trimmed = value.trim()
  if (trimmed.length < 10) {
    return 'Ingresa una dirección de entrega completa (mínimo 10 caracteres).'
  }
  if (!ADDRESS_ALLOWED_REGEX.test(trimmed)) {
    return 'La dirección solo puede incluir letras, números y signos básicos (. , # - /).'
  }
  const alphaWords = trimmed.match(ADDRESS_ALPHA_WORDS_REGEX) || []
  if (alphaWords.length < 2) {
    return 'Ingresa una dirección coherente con al menos 2 palabras (ej. Urb. Los Palos Grandes, Edif. Ávila).'
  }
  return ''
}

export function CartDrawer({ isOpen, onClose }) {
  const { theme, store, products, shapeClasses, refreshFromSupabase } =
    useTheme()
  const {
    items,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
    syncCartWithLiveStock,
  } = useCart()

  const deliveryEnabled = store.deliveryEnabled !== false
  const pickupEnabled = store.pickupEnabled !== false
  const availablePaymentMethods =
    Array.isArray(store.paymentMethods) && store.paymentMethods.length > 0
      ? store.paymentMethods
      : ['Pago Móvil', 'Zelle', 'Efectivo', 'Binance']

  const [selectedDeliveryType, setSelectedDeliveryType] = useState(
    deliveryEnabled ? 'delivery' : 'pickup',
  )
  const [customerName, setCustomerName] = useState('')
  const [nameError, setNameError] = useState('')
  const [address, setAddress] = useState('')
  const [addressError, setAddressError] = useState('')
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(
    availablePaymentMethods[0],
  )
  const [checkingStock, setCheckingStock] = useState(false)
  const [stockIssues, setStockIssues] = useState([])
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

  // Resolve active delivery type & payment method dynamically against admin config
  const deliveryType =
    deliveryEnabled && pickupEnabled
      ? selectedDeliveryType
      : deliveryEnabled
        ? 'delivery'
        : 'pickup'

  const paymentMethod = availablePaymentMethods.includes(selectedPaymentMethod)
    ? selectedPaymentMethod
    : availablePaymentMethods[0]

  const isStoreClosed = store.isOpen === false
  const isDelivery = deliveryType === 'delivery' && deliveryEnabled
  const deliveryFee = isDelivery ? Number(store.deliveryFee || 0) : 0
  const total = subtotal + deliveryFee
  const primaryText = getContrastColor(theme.primaryColor)

  const handleClose = () => {
    setStockIssues([])
    setError('')
    setNameError('')
    setAddressError('')
    onClose()
  }

  const handleNameChange = (e) => {
    const raw = e.target.value
    if (NAME_DISALLOWED_CHARS.test(raw)) {
      const sanitized = raw.replace(NAME_DISALLOWED_CHARS, '')
      setCustomerName(sanitized)
      setNameError('Ingresa un nombre y apellido válido, solo letras.')
    } else {
      setCustomerName(raw)
      if (nameError) setNameError('')
    }
    if (error) setError('')
  }

  const handleAddressChange = (e) => {
    setAddress(e.target.value)
    if (addressError) setAddressError('')
    if (error) setError('')
  }

  const handleCheckout = async (e) => {
    e.preventDefault()
    if (!items.length || checkingStock || isStoreClosed) return

    // 1. Strict client-side validation
    const nextNameError = validateCustomerName(customerName)
    const nextAddressError = isDelivery ? validateDeliveryAddress(address) : ''

    setNameError(nextNameError)
    setAddressError(nextAddressError)

    if (nextNameError || nextAddressError) {
      setError('Revisa los campos marcados antes de enviar tu pedido.')
      return
    }

    setError('')
    setStockIssues([])
    setCheckingStock(true)

    try {
      // 2. Real-time stock & store open-state validation against Supabase
      const productIds = [...new Set(items.map((item) => item.productId))]
      let liveById = {}

      if (isSupabaseConfigured && supabase) {
        const [productsRes, settingsRes] = await Promise.all([
          supabase
            .from('products')
            .select('id, name, available, extras')
            .in('id', productIds),
          supabase
            .from('store_settings')
            .select('is_open')
            .eq('id', 1)
            .maybeSingle(),
        ])

        if (productsRes.error) {
          throw new Error(
            'No pudimos verificar la disponibilidad actual. Intenta nuevamente.',
          )
        }

        if (settingsRes.data && settingsRes.data.is_open === false) {
          await refreshFromSupabase()
          setError(
            'El local acaba de cerrar su recepción de pedidos en este momento.',
          )
          return
        }

        liveById = Object.fromEntries(
          (productsRes.data || []).map((row) => [row.id, row]),
        )
      } else {
        liveById = Object.fromEntries(products.map((p) => [p.id, p]))
      }

      // 3. Check products and selected extras availability
      const issuesSet = new Set()
      for (const item of items) {
        const liveProd = liveById[item.productId]
        if (!liveProd || liveProd.available === false) {
          issuesSet.add(`Producto agotado: “${item.name}”`)
          continue
        }

        const liveExtras = Array.isArray(liveProd.extras) ? liveProd.extras : []
        const liveExtrasById = Object.fromEntries(
          liveExtras.map((ex) => [ex.id, ex]),
        )

        for (const selectedExtra of item.extras || []) {
          const liveExtra = liveExtrasById[selectedExtra.id]
          if (!liveExtra || liveExtra.available === false) {
            issuesSet.add(
              `Extra agotado en “${item.name}”: ${selectedExtra.name}`,
            )
          }
        }
      }

      const issues = Array.from(issuesSet)

      // 4. Stop checkout if anything just sold out
      if (issues.length > 0) {
        syncCartWithLiveStock(liveById)
        setStockIssues(issues)
        refreshFromSupabase()
        return
      }

      // 5. All valid & in stock -> build and open WhatsApp URL
      const url = buildWhatsAppOrderUrl({
        whatsappNumber: store.whatsappNumber,
        storeName: store.name,
        items,
        deliveryType,
        customerName: customerName.trim(),
        address: isDelivery ? address.trim() : '',
        paymentMethod,
        subtotal,
        deliveryFee,
      })

      const opened = window.open(url, '_blank', 'noopener,noreferrer')
      if (!opened) {
        window.location.href = url
      }
    } catch (err) {
      setError(
        err.message || 'Ocurrió un error al validar tu pedido. Intenta de nuevo.',
      )
    } finally {
      setCheckingStock(false)
    }
  }

  const closedNoticeBox = isStoreClosed && (
    <div
      role="status"
      className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-950 flex items-start gap-3"
    >
      <Clock className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
      <div className="min-w-0">
        <p className="text-sm font-bold leading-snug">
          El local se encuentra cerrado en este momento
        </p>
        <p className="text-xs text-red-900/80 mt-1">
          Puedes seguir explorando el menú, pero no es posible enviar pedidos
          hasta nuestra próxima apertura.
        </p>
        {store.schedule && (
          <p className="text-xs font-semibold text-red-950 mt-1.5">
            Horario de atención: {store.schedule}
          </p>
        )}
      </div>
    </div>
  )

  const stockAlertBox = stockIssues.length > 0 && (
    <div
      role="alert"
      className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 space-y-2.5"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="text-sm font-bold leading-snug">
            Actualizamos tu pedido por cambios de disponibilidad
          </p>
          <p className="text-xs text-amber-900/80 mt-0.5">
            Mientras armabas tu carrito, lo siguiente se acaba de agotar y fue
            retirado automáticamente:
          </p>
        </div>
      </div>

      <ul className="list-disc pl-6 space-y-1 text-xs font-semibold text-amber-950">
        {stockIssues.map((msg) => (
          <li key={msg}>{msg}</li>
        ))}
      </ul>

      <button
        type="button"
        onClick={handleClose}
        className={`w-full py-2.5 px-3 text-xs font-bold bg-amber-900 hover:bg-amber-950 text-white transition-colors cursor-pointer ${shapeClasses.button}`}
      >
        Volver al menú para elegir otra alternativa
      </button>
    </div>
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 animate-fade-in"
      onClick={handleClose}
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
            <ShoppingBag
              className="h-5 w-5"
              style={{ color: theme.primaryColor }}
            />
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
              onClick={handleClose}
              className="h-8 w-8 rounded-full flex items-center justify-center border border-black/10 cursor-pointer"
              aria-label="Cerrar carrito"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Empty State */}
        {items.length === 0 ? (
          <div className="p-6 sm:p-8 space-y-5 overflow-y-auto">
            {closedNoticeBox}
            {stockAlertBox}

            <div className="py-4 text-center space-y-3">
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
                onClick={handleClose}
                className={`mt-2 px-5 py-2.5 text-sm font-semibold cursor-pointer ${shapeClasses.button}`}
                style={{
                  backgroundColor: theme.primaryColor,
                  color: primaryText,
                }}
              >
                Volver al menú
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="flex flex-col flex-1 min-h-0">
            <div className="overflow-y-auto flex-1 p-5 space-y-5">
              {closedNoticeBox}
              {stockAlertBox}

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

              {/* Delivery vs Pickup (only shows modes enabled by admin) */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-2">
                  Modalidad de entrega
                </p>
                {deliveryEnabled && pickupEnabled ? (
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
                            setSelectedDeliveryType(option.id)
                            setAddressError('')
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
                ) : (
                  <div
                    className={`flex items-center gap-2 py-2.5 px-3.5 text-sm font-semibold border border-black/10 ${shapeClasses.button}`}
                    style={{
                      backgroundColor: theme.cardBgColor,
                      color: theme.textColor,
                    }}
                  >
                    {isDelivery ? (
                      <>
                        <Bike
                          className="h-4 w-4"
                          style={{ color: theme.primaryColor }}
                        />
                        <span>Delivery (Envío a domicilio)</span>
                      </>
                    ) : (
                      <>
                        <Store
                          className="h-4 w-4"
                          style={{ color: theme.primaryColor }}
                        />
                        <span>Retiro en tienda</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Customer details with strict validation */}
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
                    onChange={handleNameChange}
                    onBlur={() => {
                      if (customerName) {
                        setNameError(validateCustomerName(customerName))
                      }
                    }}
                    placeholder="Ej. María Fernanda López"
                    className={`w-full px-3.5 py-2.5 text-sm border outline-none focus:ring-2 ${
                      theme.cardShape === 'square' ? 'rounded-none' : 'rounded-xl'
                    } ${nameError ? 'border-red-500' : 'border-black/12'}`}
                    style={{
                      backgroundColor: theme.cardBgColor,
                      color: theme.textColor,
                      '--tw-ring-color': nameError
                        ? '#EF4444'
                        : theme.primaryColor,
                    }}
                  />
                  {nameError && (
                    <p className="mt-1 text-xs font-semibold text-red-600">
                      {nameError}
                    </p>
                  )}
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
                      onChange={handleAddressChange}
                      onBlur={() => {
                        if (address) {
                          setAddressError(validateDeliveryAddress(address))
                        }
                      }}
                      placeholder="Ej. Urb. Los Palos Grandes, Av. 3, Edif. Ávila, Apto 4B"
                      className={`w-full px-3.5 py-2.5 text-sm border outline-none resize-none focus:ring-2 ${
                        theme.cardShape === 'square'
                          ? 'rounded-none'
                          : 'rounded-xl'
                      } ${addressError ? 'border-red-500' : 'border-black/12'}`}
                      style={{
                        backgroundColor: theme.cardBgColor,
                        color: theme.textColor,
                        '--tw-ring-color': addressError
                          ? '#EF4444'
                          : theme.primaryColor,
                      }}
                    />
                    {addressError && (
                      <p className="mt-1 text-xs font-semibold text-red-600">
                        {addressError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Dynamic Payment Methods configured from /admin */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-2">
                  Método de pago
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {availablePaymentMethods.map((method) => {
                    const active = paymentMethod === method
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setSelectedPaymentMethod(method)}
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
                disabled={checkingStock || isStoreClosed}
                className={`w-full py-3.5 px-4 font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer ${shapeClasses.button}`}
                style={{
                  backgroundColor: isStoreClosed ? '#78716C' : '#16A34A',
                  color: '#FFFFFF',
                }}
              >
                {isStoreClosed ? (
                  <>
                    <Clock className="h-5 w-5" />
                    <span>Local cerrado — Pedidos pausados</span>
                  </>
                ) : checkingStock ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Verificando disponibilidad...</span>
                  </>
                ) : (
                  <>
                    <MessageCircle className="h-5 w-5" />
                    <span>
                      Enviar pedido por WhatsApp · {formatPrice(total)}
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
