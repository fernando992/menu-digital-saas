import { ShoppingBag } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useCart } from '../context/CartContext'
import { formatPrice, getContrastColor } from '../utils/whatsapp'

export function FloatingCartBar({ onOpenCart }) {
  const { theme, shapeClasses, containerMaxWidth } = useTheme()
  const { totalItems, subtotal } = useCart()

  if (totalItems === 0) return null

  const primaryText = getContrastColor(theme.primaryColor)

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 pointer-events-none px-4 pb-4 sm:pb-5">
      <div className={`mx-auto ${containerMaxWidth}`}>
        <button
          type="button"
          onClick={onOpenCart}
          className={`pointer-events-auto w-full py-3.5 px-4 shadow-lg flex items-center justify-between gap-3 transition-transform active:scale-[0.98] cursor-pointer ${shapeClasses.button}`}
          style={{
            backgroundColor: theme.primaryColor,
            color: primaryText,
          }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="h-7 min-w-7 px-2 rounded-full text-xs font-bold flex items-center justify-center"
              style={{
                backgroundColor: 'rgba(0,0,0,0.18)',
                color: primaryText,
              }}
            >
              {totalItems}
            </span>
            <span className="text-sm font-semibold flex items-center gap-1.5">
              <ShoppingBag className="h-4 w-4" />
              Ver mi pedido
            </span>
          </div>

          <span className="text-base font-bold tabular-nums">
            {formatPrice(subtotal)}
          </span>
        </button>
      </div>
    </div>
  )
}
