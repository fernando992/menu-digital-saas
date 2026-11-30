import { Clock, ExternalLink, MapPin, Phone, X } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { formatPrice, getContrastColor } from '../utils/whatsapp'

export function StoreInfoModal({ isOpen, onClose }) {
  const { store, theme, shapeClasses } = useTheme()

  if (!isOpen) return null

  const primaryText = getContrastColor(theme.primaryColor)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="store-info-title"
    >
      <div
        className={`w-full max-w-md overflow-hidden shadow-2xl animate-sheet-up ${shapeClasses.modal}`}
        style={{ backgroundColor: theme.bgColor, color: theme.textColor }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-5 py-4 border-b border-black/8 flex items-center justify-between"
          style={{ backgroundColor: theme.cardBgColor }}
        >
          <h2 id="store-info-title" className="font-editorial text-xl font-bold">
            Información del local
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full flex items-center justify-center border border-black/10 cursor-pointer"
            aria-label="Cerrar información"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-sm">
          <div
            className={`p-4 border border-black/8 space-y-3 ${shapeClasses.card}`}
            style={{ backgroundColor: theme.cardBgColor }}
          >
            <div className="flex items-start gap-3">
              <MapPin
                className="h-4 w-4 mt-0.5 shrink-0"
                style={{ color: theme.primaryColor }}
              />
              <div>
                <p className="font-semibold">Dirección</p>
                <p className="opacity-70 leading-relaxed">{store.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock
                className="h-4 w-4 mt-0.5 shrink-0"
                style={{ color: theme.primaryColor }}
              />
              <div>
                <p className="font-semibold">Horario y preparación</p>
                <p className="opacity-70">{store.schedule}</p>
                <p className="opacity-65 text-xs mt-0.5">
                  Tiempo estimado: {store.prepTime} · Delivery{' '}
                  {formatPrice(store.deliveryFee)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone
                className="h-4 w-4 mt-0.5 shrink-0"
                style={{ color: theme.primaryColor }}
              />
              <div>
                <p className="font-semibold">WhatsApp</p>
                <p className="opacity-70">+{store.whatsappNumber}</p>
              </div>
            </div>
          </div>

          <a
            href={store.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full py-3 px-4 font-semibold text-sm flex items-center justify-center gap-2 transition-transform active:scale-[0.98] ${shapeClasses.button}`}
            style={{
              backgroundColor: theme.primaryColor,
              color: primaryText,
            }}
          >
            <span>Abrir en Google Maps</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  )
}
