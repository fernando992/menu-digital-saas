import { Flame, Plus } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useCart } from '../context/CartContext'
import { formatPrice, getContrastColor } from '../utils/whatsapp'

export function RecommendedCarousel({ products, onSelectProduct }) {
  const { theme, shapeClasses } = useTheme()
  const { getProductQuantity } = useCart()

  const recommended = products.filter((p) => p.recommended)
  if (!recommended.length) return null

  const primaryText = getContrastColor(theme.primaryColor)

  return (
    <section className="pt-3 pb-2" aria-label="Recomendados de la Casa">
      <div className="px-4 sm:px-5 mb-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Flame className="h-4 w-4" style={{ color: theme.primaryColor }} />
          <h2
            className="font-editorial text-lg font-bold tracking-tight"
            style={{ color: theme.textColor }}
          >
            Recomendados de la Casa
          </h2>
        </div>
        <span
          className="text-xs font-medium opacity-55"
          style={{ color: theme.textColor }}
        >
          Desliza →
        </span>
      </div>

      <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 sm:px-5 pb-2 snap-x snap-mandatory">
        {recommended.map((product) => {
          const isSoldOut = product.available === false
          const qty = getProductQuantity(product.id)
          return (
            <article
              key={product.id}
              onClick={() => !isSoldOut && onSelectProduct(product)}
              aria-disabled={isSoldOut}
              className={`group shrink-0 w-56 sm:w-60 snap-start overflow-hidden border border-black/8 shadow-xs transition-transform flex flex-col ${shapeClasses.card} ${
                isSoldOut
                  ? 'grayscale opacity-65 cursor-not-allowed'
                  : 'active:scale-[0.98] cursor-pointer'
              }`}
              style={{ backgroundColor: theme.cardBgColor }}
            >
              <div className="relative h-32 w-full overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className={`h-full w-full object-cover ${
                    isSoldOut
                      ? ''
                      : 'transition-transform duration-300 group-hover:scale-105'
                  }`}
                />
                {isSoldOut ? (
                  <span className="absolute inset-0 bg-black/45 flex items-center justify-center">
                    <span className="px-2.5 py-0.5 rounded bg-stone-900/90 text-white text-[11px] font-bold uppercase tracking-wider">
                      Agotado
                    </span>
                  </span>
                ) : (
                  <>
                    {product.badge && (
                      <span
                        className={`absolute top-2.5 left-2.5 px-2 py-0.5 text-[11px] font-semibold shadow-xs ${shapeClasses.badge}`}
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
                  </>
                )}
              </div>

              <div className="p-3 flex flex-col flex-1 justify-between gap-2">
                <div>
                  <h3
                    className="font-semibold text-sm leading-snug line-clamp-1"
                    style={{ color: theme.textColor }}
                  >
                    {product.name}
                  </h3>
                  <p
                    className="mt-0.5 text-xs leading-relaxed line-clamp-2 opacity-65"
                    style={{ color: theme.textColor }}
                  >
                    {product.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span
                    className="text-sm font-bold tracking-tight"
                    style={{
                      color: isSoldOut ? theme.textColor : theme.primaryColor,
                    }}
                  >
                    {formatPrice(product.price)}
                  </span>
                  {isSoldOut ? (
                    <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-700 text-[10px] font-bold">
                      Agotado
                    </span>
                  ) : (
                    <span
                      className={`h-7 w-7 flex items-center justify-center shadow-xs transition-transform group-hover:scale-105 ${shapeClasses.button}`}
                      style={{
                        backgroundColor: theme.primaryColor,
                        color: primaryText,
                      }}
                      aria-hidden="true"
                    >
                      <Plus className="h-4 w-4 stroke-[2.5]" />
                    </span>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
