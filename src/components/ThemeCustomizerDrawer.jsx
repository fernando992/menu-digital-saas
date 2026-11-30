import {
  LayoutGrid,
  LayoutList,
  RotateCcw,
  Square,
  X,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { THEME_PRESETS } from '../data/mockMenu'
import { getContrastColor } from '../utils/whatsapp'

const SHAPE_OPTIONS = [
  { id: 'rounded', label: 'Redondeado', hint: 'rounded-2xl' },
  { id: 'square', label: 'Recto', hint: 'rounded-none' },
  { id: 'pill', label: 'Cápsula', hint: 'rounded-3xl' },
]

const LAYOUT_OPTIONS = [
  { id: 'list-compact', label: 'Lista compacta', icon: LayoutList },
  { id: 'grid-2', label: 'Grilla 2 col', icon: LayoutGrid },
  { id: 'hero-large', label: 'Hero grande', icon: Square },
]

export function ThemeCustomizerDrawer({ isOpen, onClose }) {
  const { theme, store, updateTheme, updateStore, resetTheme, shapeClasses } =
    useTheme()

  if (!isOpen) return null

  const primaryText = getContrastColor(theme.primaryColor)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-end bg-black/40 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Personalizador de tema y layout"
    >
      <div
        className="w-full sm:w-96 max-h-[90dvh] sm:h-full sm:max-h-none flex flex-col overflow-hidden shadow-2xl animate-sheet-up rounded-t-3xl sm:rounded-none"
        style={{ backgroundColor: '#FAF8F5', color: '#1C1917' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-white border-b border-black/8 flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-lg font-bold">
              Tema y Layout en vivo
            </h2>
            <p className="text-xs opacity-60">
              Guardado automáticamente en localStorage
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full flex items-center justify-center border border-black/10 cursor-pointer"
            aria-label="Cerrar personalizador"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-6 text-sm">
          {/* Layout selector */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-2.5">
              Diseño de tarjetas (cardLayout)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {LAYOUT_OPTIONS.map((opt) => {
                const Icon = opt.icon
                const active = theme.cardLayout === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateTheme({ cardLayout: opt.id })}
                    className={`p-2.5 border text-xs font-semibold flex flex-col items-center gap-1.5 cursor-pointer transition-all ${shapeClasses.button}`}
                    style={
                      active
                        ? {
                            backgroundColor: theme.primaryColor,
                            color: primaryText,
                            borderColor: theme.primaryColor,
                          }
                        : {
                            backgroundColor: '#FFFFFF',
                            color: '#1C1917',
                            borderColor: 'rgba(0,0,0,0.1)',
                          }
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-center leading-tight">{opt.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Shape selector */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-2.5">
              Forma de bordes (cardShape)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {SHAPE_OPTIONS.map((opt) => {
                const active = theme.cardShape === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateTheme({ cardShape: opt.id })}
                    className={`py-2.5 px-2 border text-xs font-semibold cursor-pointer transition-all ${
                      opt.id === 'square'
                        ? 'rounded-none'
                        : opt.id === 'pill'
                          ? 'rounded-full'
                          : 'rounded-xl'
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: theme.primaryColor,
                            color: primaryText,
                            borderColor: theme.primaryColor,
                          }
                        : {
                            backgroundColor: '#FFFFFF',
                            color: '#1C1917',
                            borderColor: 'rgba(0,0,0,0.1)',
                          }
                    }
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Curated warm presets */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-2.5">
              Paletas editoriales
            </p>
            <div className="grid grid-cols-2 gap-2">
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    updateTheme({
                      primaryColor: preset.primaryColor,
                      bgColor: preset.bgColor,
                      cardBgColor: preset.cardBgColor,
                      textColor: preset.textColor,
                    })
                  }
                  className="p-2.5 rounded-xl bg-white border border-black/10 flex items-center gap-2.5 text-left cursor-pointer hover:border-black/25 transition-colors"
                >
                  <span
                    className="h-6 w-6 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: preset.primaryColor }}
                  />
                  <span className="text-xs font-semibold leading-tight">
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Color pickers */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-2.5">
              Colores personalizados
            </p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'primaryColor', label: 'Principal' },
                { key: 'bgColor', label: 'Fondo menú' },
                { key: 'cardBgColor', label: 'Tarjetas' },
                { key: 'textColor', label: 'Textos' },
              ].map((field) => (
                <label
                  key={field.key}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-black/10 cursor-pointer"
                >
                  <div>
                    <span className="block text-xs font-semibold">
                      {field.label}
                    </span>
                    <span className="text-[11px] font-mono opacity-55 uppercase">
                      {theme[field.key]}
                    </span>
                  </div>
                  <input
                    type="color"
                    value={theme[field.key]}
                    onChange={(e) =>
                      updateTheme({ [field.key]: e.target.value })
                    }
                    className="h-7 w-7 rounded-md border-0 cursor-pointer bg-transparent"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Store live open/closed toggle */}
          <div className="p-3.5 rounded-xl bg-white border border-black/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold">Estado del local</p>
              <p className="text-[11px] opacity-60">
                Cambia el badge en vivo de la cabecera
              </p>
            </div>
            <button
              type="button"
              onClick={() => updateStore({ isOpen: !store.isOpen })}
              className="px-3 py-1.5 rounded-full text-xs font-semibold border border-black/10 cursor-pointer"
              style={{
                backgroundColor: store.isOpen ? '#ECFDF5' : '#FEF2F2',
                color: store.isOpen ? '#065F46' : '#991B1B',
              }}
            >
              {store.isOpen ? '🟢 Abierto' : '🔴 Cerrado'}
            </button>
          </div>
        </div>

        <div className="p-4 bg-white border-t border-black/8">
          <button
            type="button"
            onClick={resetTheme}
            className="w-full py-2.5 px-4 rounded-xl border border-black/12 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-black/[0.03] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restaurar valores por defecto</span>
          </button>
        </div>
      </div>
    </div>
  )
}
