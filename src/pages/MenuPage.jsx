import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useCart } from '../context/CartContext'
import { StoreHeader } from '../components/StoreHeader'
import { RecommendedCarousel } from '../components/RecommendedCarousel'
import { StickyNav } from '../components/StickyNav'
import { ProductCard } from '../components/ProductCard'
import { ProductModal } from '../components/ProductModal'
import { FloatingCartBar } from '../components/FloatingCartBar'
import { CartDrawer } from '../components/CartDrawer'
import { StoreInfoModal } from '../components/StoreInfoModal'
import { ThemeCustomizerDrawer } from '../components/ThemeCustomizerDrawer'

export function MenuPage() {
  const { theme, store, categories, products, containerMaxWidth } = useTheme()
  const { totalItems } = useCart()

  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isInfoOpen, setIsInfoOpen] = useState(false)
  const [isThemeOpen, setIsThemeOpen] = useState(false)

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === 'all' || product.categoryId === activeCategory
      if (!matchesCategory) return false
      if (!normalizedQuery) return true
      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery)
      )
    })
  }, [products, activeCategory, normalizedQuery])

  const groupedSections = useMemo(() => {
    if (activeCategory !== 'all' || normalizedQuery) {
      return null
    }
    return categories
      .filter((c) => c.id !== 'all')
      .map((cat) => ({
        ...cat,
        items: products.filter((p) => p.categoryId === cat.id),
      }))
      .filter((section) => section.items.length > 0)
  }, [activeCategory, normalizedQuery, categories, products])

  const gridClass =
    theme.cardLayout === 'grid-2'
      ? 'grid grid-cols-2 gap-3 sm:gap-4'
      : theme.cardLayout === 'hero-large'
        ? 'grid grid-cols-1 gap-4 sm:gap-5'
        : 'grid grid-cols-1 gap-3'

  return (
    <div className="min-h-dvh w-full bg-[#EFECE6] sm:py-5 sm:px-4">
      <div
        className={`mx-auto w-full min-h-dvh sm:min-h-[calc(100dvh-2.5rem)] transition-[max-width] duration-300 sm:shadow-xl sm:border sm:border-black/8 sm:overflow-x-clip ${containerMaxWidth} ${
          theme.cardShape === 'square' ? 'sm:rounded-none' : 'sm:rounded-3xl'
        }`}
        style={{
          backgroundColor: theme.bgColor,
          color: theme.textColor,
        }}
      >
        <StoreHeader
          onOpenInfo={() => setIsInfoOpen(true)}
          onOpenTheme={() => setIsThemeOpen(true)}
        />

        {!normalizedQuery && (
          <RecommendedCarousel
            products={products}
            onSelectProduct={setSelectedProduct}
          />
        )}

        <StickyNav
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main
          className={`px-4 sm:px-5 pt-5 ${
            totalItems > 0 ? 'pb-28' : 'pb-12'
          }`}
        >
          {groupedSections ? (
            <div className="space-y-8">
              {groupedSections.map((section) => (
                <section key={section.id} aria-labelledby={`cat-${section.id}`}>
                  <div className="flex items-baseline justify-between mb-3.5">
                    <h2
                      id={`cat-${section.id}`}
                      className="font-editorial text-xl font-bold tracking-tight"
                    >
                      {section.name}
                    </h2>
                    <span className="text-xs font-medium opacity-50">
                      {section.items.length}{' '}
                      {section.items.length === 1 ? 'opción' : 'opciones'}
                    </span>
                  </div>

                  <div className={gridClass}>
                    {section.items.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onSelect={setSelectedProduct}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div>
              <div className="flex items-baseline justify-between mb-3.5">
                <h2 className="font-editorial text-xl font-bold tracking-tight">
                  {normalizedQuery
                    ? `Resultados para “${searchQuery.trim()}”`
                    : categories.find((c) => c.id === activeCategory)?.name}
                </h2>
                <span className="text-xs font-medium opacity-50">
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'plato' : 'platos'}
                </span>
              </div>
              <div className={gridClass}>
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={setSelectedProduct}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="py-14 text-center space-y-2.5">
              <SearchX className="h-9 w-9 mx-auto opacity-35" />
              <p className="font-editorial text-lg font-bold">
                No encontramos ese plato
              </p>
              <p className="text-sm opacity-65">
                Prueba con otro término o vuelve a explorar todas las categorías.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setActiveCategory('all')
                }}
                className="mt-2 text-xs font-bold underline underline-offset-4 cursor-pointer"
                style={{ color: theme.primaryColor }}
              >
                Ver todo el menú
              </button>
            </div>
          )}

          {/* Subtle editorial footer */}
          <footer className="mt-12 pt-6 border-t border-black/8 text-center text-xs opacity-60 space-y-1.5">
            <p className="font-semibold">{store.name}</p>
            <p>
              {store.schedule} · {store.instagram}
            </p>
            <p className="pt-1">
              <Link
                to="/admin"
                className="underline underline-offset-4 hover:opacity-100"
              >
                Panel de administración
              </Link>
            </p>
          </footer>
        </main>
      </div>

      <FloatingCartBar onOpenCart={() => setIsCartOpen(true)} />

      <ProductModal
        key={selectedProduct?.id ?? 'closed'}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      <StoreInfoModal
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
      />

      <ThemeCustomizerDrawer
        isOpen={isThemeOpen}
        onClose={() => setIsThemeOpen(false)}
      />
    </div>
  )
}
