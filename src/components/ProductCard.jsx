import { Plus } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useCart } from '../context/CartContext'
import { formatPrice, getContrastColor } from '../utils/whatsapp'

export function ProductCard({ product, onSelect }) {
  const { theme, shapeClasses } = useTheme()
  const { getProductQuantity } = useCart()

  const qty = getProductQuantity(product.id)
  const primaryText = getContrastColor(theme.primaryColor)

  // LAYOUT 1: list-compact (foto cuadrada izquierda, info y botón + derecha)
  if (theme.cardLayout === 'list-compact') {
    return (
      <article
        onClick={() => onSelect(product)}
        className={`group flex items-center gap-3.5 p-3 border border-black/8 shadow-xs transition-all active:scale-[0.99] cursor-pointer ${shapeClasses.card}`}
        style={{ backgroundColor: theme.cardBgColor }}
      >
        <div
          className={`relative h-24 w-24 shrink-0 overflow-hidden bg-black/5 ${shapeClasses.imageCompact}`}
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {qty > 0 && (
            <span
              className="absolute top-1.5 left-1.5 h-5 min-w-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center shadow-sm"
              style={{
                backgroundColor: theme.primaryColor,
                color: primaryText,
              }}
            >
              {qty}
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch py-0.5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3
                className="font-semibold text-[15px] leading-snug line-clamp-1"
                style={{ color: theme.textColor }}
              >
                {product.name}
              </h3>
            </div>
            <p
              className="mt-1 text-xs leading-relaxed line-clamp-2 opacity-65"
              style={{ color: theme.textColor }}
            >
              {product.description}
            </p>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <span
              className="text-sm font-bold tracking-tight"
              style={{ color: theme.primaryColor }}
            >
              {formatPrice(product.price)}
            </span>

            <span
              className={`h-8 w-8 flex items-center justify-center shadow-xs transition-transform group-hover:scale-105 ${shapeClasses.button}`}
              style={{
                backgroundColor: theme.primaryColor,
                color: primaryText,
              }}
              aria-hidden="true"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
            </span>
          </div>
        </div>
      </article>
    )
  }

  // LAYOUT 2: grid-2 (cuadrícula de 2 columnas con foto grande arriba y precio abajo)
  if (theme.cardLayout === 'grid-2') {
    return (
      <article
        onClick={() => onSelect(product)}
        className={`group flex flex-col overflow-hidden border border-black/8 shadow-xs transition-all active:scale-[0.98] cursor-pointer ${shapeClasses.card}`}
        style={{ backgroundColor: theme.cardBgColor }}
      >
        <div
          className={`relative aspect-[4/3] w-full overflow-hidden bg-black/5 ${
            theme.cardShape === 'pill' ? 'p-2 pb-0' : ''
          }`}
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
              theme.cardShape === 'pill' ? 'rounded-2xl' : ''
            }`}
          />
          {product.badge && (
            <span
              className={`absolute top-2.5 left-2.5 px-2 py-0.5 text-[10px] font-semibold shadow-xs ${shapeClasses.badge}`}
              style={{
                backgroundColor: theme.cardBgColor,
                color: theme.textColor,
              }}
            >
              {product.badge}
            </span>
          )}
          {qty > 0 && (
            <span
              className="absolute top-2.5 right-2.5 h-6 min-w-6 px-1.5 rounded-full text-xs font-bold flex items-center justify-center shadow-sm"
              style={{
                backgroundColor: theme.primaryColor,
                color: primaryText,
              }}
            >
              {qty}
            </span>
          )}
        </div>

        <div className="p-3 flex flex-col flex-1 justify-between gap-2">
          <div>
            <h3
              className="font-semibold text-sm leading-snug line-clamp-2"
              style={{ color: theme.textColor }}
            >
              {product.name}
            </h3>
            <p
              className="mt-1 text-xs leading-relaxed line-clamp-2 opacity-65"
              style={{ color: theme.textColor }}
            >
              {product.description}
            </p>
          </div>

          <div className="pt-1 flex items-center justify-between gap-2">
            <span
              className="text-sm font-bold tracking-tight"
              style={{ color: theme.primaryColor }}
            >
              {formatPrice(product.price)}
            </span>
            <span
              className={`h-8 w-8 flex items-center justify-center shadow-xs transition-transform group-hover:scale-105 ${shapeClasses.button}`}
              style={{
                backgroundColor: theme.primaryColor,
                color: primaryText,
              }}
              aria-hidden="true"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
            </span>
          </div>
        </div>
      </article>
    )
  }

  // LAYOUT 3: hero-large (tarjetas grandes panorámicas con foto arriba y detalles abajo)
  return (
    <article
      onClick={() => onSelect(product)}
      className={`group overflow-hidden border border-black/8 shadow-xs transition-all active:scale-[0.99] cursor-pointer ${shapeClasses.card}`}
      style={{ backgroundColor: theme.cardBgColor }}
    >
      <div
        className={`relative aspect-[16/9] w-full overflow-hidden bg-black/5 ${
          theme.cardShape === 'pill' ? 'p-3 pb-0' : ''
        }`}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
            theme.cardShape === 'pill' ? 'rounded-3xl' : ''
          }`}
        />
        {product.badge && (
          <span
            className={`absolute top-3.5 left-3.5 px-2.5 py-1 text-xs font-semibold shadow-xs ${shapeClasses.badge}`}
            style={{
              backgroundColor: theme.cardBgColor,
              color: theme.textColor,
            }}
          >
            {product.badge}
          </span>
        )}
        {qty > 0 && (
          <span
            className="absolute top-3.5 right-3.5 h-7 min-w-7 px-2 rounded-full text-xs font-bold flex items-center justify-center shadow-sm"
            style={{
              backgroundColor: theme.primaryColor,
              color: primaryText,
            }}
          >
            {qty} en pedido
          </span>
        )}
      </div>

      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3
              className="font-editorial text-lg font-bold leading-snug"
              style={{ color: theme.textColor }}
            >
              {product.name}
            </h3>
            <p
              className="mt-1.5 text-sm leading-relaxed opacity-70"
              style={{ color: theme.textColor }}
            >
              {product.description}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-black/6">
          <div>
            <span
              className="text-xs block opacity-55"
              style={{ color: theme.textColor }}
            >
              Precio
            </span>
            <span
              className="text-lg font-bold tracking-tight"
              style={{ color: theme.primaryColor }}
            >
              {formatPrice(product.price)}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold shadow-xs transition-transform group-hover:scale-[1.02] ${shapeClasses.button}`}
            style={{
              backgroundColor: theme.primaryColor,
              color: primaryText,
            }}
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Agregar</span>
          </span>
        </div>
      </div>
    </article>
  )
}
