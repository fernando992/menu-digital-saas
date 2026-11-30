import { Search, X } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { getContrastColor } from '../utils/whatsapp'

export function StickyNav({
  categories,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}) {
  const { theme, shapeClasses } = useTheme()
  const primaryText = getContrastColor(theme.primaryColor)

  return (
    <div
      className="sticky top-0 z-30 pt-2.5 pb-3 border-b border-black/8"
      style={{ backgroundColor: theme.bgColor }}
    >
      {/* Quick Search */}
      <div className="px-4 sm:px-5 mb-2.5">
        <div
          className={`flex items-center gap-2 px-3.5 py-2.5 border border-black/10 transition-shadow focus-within:ring-2 ${shapeClasses.input}`}
          style={{
            backgroundColor: theme.cardBgColor,
            '--tw-ring-color': theme.primaryColor,
          }}
        >
          <Search
            className="h-4 w-4 shrink-0 opacity-50"
            style={{ color: theme.textColor }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar burgers, pizzas, cafés..."
            className="w-full bg-transparent text-sm outline-none placeholder:opacity-50"
            style={{ color: theme.textColor }}
            aria-label="Buscar en el menú"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="p-0.5 opacity-60 hover:opacity-100 cursor-pointer"
              style={{ color: theme.textColor }}
              aria-label="Limpiar búsqueda"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Category Tabs */}
      <nav
        className="flex gap-2 overflow-x-auto no-scrollbar px-4 sm:px-5"
        aria-label="Categorías del menú"
      >
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`shrink-0 px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${shapeClasses.pillButton}`}
              style={
                isActive
                  ? {
                      backgroundColor: theme.primaryColor,
                      color: primaryText,
                      borderColor: theme.primaryColor,
                    }
                  : {
                      backgroundColor: theme.cardBgColor,
                      color: theme.textColor,
                      borderColor: 'rgba(0,0,0,0.08)',
                    }
              }
            >
              {cat.name}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
