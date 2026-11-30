import { Clock, Info, MapPin, SlidersHorizontal } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export function StoreHeader({ onOpenInfo, onOpenTheme }) {
  const { store, theme, shapeClasses } = useTheme()

  return (
    <header className="relative">
      {/* Cover image with bottom gradient melting seamlessly into bgColor */}
      <div className="relative h-52 sm:h-60 w-full overflow-hidden">
        <img
          src={store.coverUrl}
          alt={store.name}
          className="h-full w-full object-cover"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(to bottom, rgba(28, 25, 23, 0.25) 0%, rgba(28, 25, 23, 0.04) 42%, ${theme.bgColor} 100%)`,
          }}
        />

        {/* Top action bar: discreet info & live theme customizer triggers */}
        <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold shadow-sm border border-black/10 ${shapeClasses.pillButton}`}
            style={{
              backgroundColor: theme.cardBgColor,
              color: theme.textColor,
            }}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                store.isOpen ? 'bg-emerald-500' : 'bg-red-500'
              }`}
            />
            {store.isOpen ? 'Abierto ahora' : 'Cerrado'}
          </span>

          <button
            type="button"
            onClick={onOpenTheme}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold shadow-sm border border-black/10 transition-transform active:scale-95 cursor-pointer ${shapeClasses.pillButton}`}
            style={{
              backgroundColor: theme.cardBgColor,
              color: theme.textColor,
            }}
            title="Personalizar tema y layout"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: theme.primaryColor }} />
            <span>Diseño</span>
          </button>
        </div>
      </div>

      {/* Overlapping circular avatar & editorial store identity */}
      <div className="relative px-4 sm:px-5 -mt-12 pb-3">
        <div className="flex items-end justify-between gap-3">
          <div
            className="h-20 w-20 sm:h-22 sm:w-22 rounded-full overflow-hidden shadow-md shrink-0"
            style={{
              border: `4px solid ${theme.bgColor}`,
              backgroundColor: theme.cardBgColor,
            }}
          >
            <img
              src={store.avatarUrl}
              alt={`Logo ${store.name}`}
              className="h-full w-full object-cover"
            />
          </div>

          <button
            type="button"
            onClick={onOpenInfo}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-black/10 shadow-xs transition-transform active:scale-95 cursor-pointer ${shapeClasses.button}`}
            style={{
              backgroundColor: theme.cardBgColor,
              color: theme.textColor,
            }}
          >
            <MapPin className="h-3.5 w-3.5" style={{ color: theme.primaryColor }} />
            <span>Ubicación e info</span>
            <Info className="h-3.5 w-3.5 opacity-55" />
          </button>
        </div>

        <div className="mt-3">
          <h1
            className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight leading-tight"
            style={{ color: theme.textColor }}
          >
            {store.name}
          </h1>
          <p
            className="mt-1.5 text-sm leading-relaxed opacity-75"
            style={{ color: theme.textColor }}
          >
            {store.tagline}
          </p>

          <div
            className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium opacity-70"
            style={{ color: theme.textColor }}
          >
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" style={{ color: theme.primaryColor }} />
              {store.prepTime}
            </span>
            <span>•</span>
            <span>{store.schedule}</span>
          </div>
        </div>
      </div>
    </header>
  )
}
