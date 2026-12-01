import { useMemo, useState } from 'react'
import { Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { formatPrice } from '../../utils/whatsapp'
import { ProductFormModal } from './ProductFormModal'

export function AdminProductsTab({ onNotify }) {
  const {
    products,
    categories,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductAvailability,
  } = useTheme()

  const [query, setQuery] = useState('')
  const [modalState, setModalState] = useState({ open: false, product: null })
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c.name])),
    [categories],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (categoryMap[p.categoryId] || '').toLowerCase().includes(q),
    )
  }, [products, query, categoryMap])

  const handleSave = async (data) => {
    if (modalState.product) {
      await updateProduct(modalState.product.id, data)
      onNotify('Producto actualizado correctamente')
    } else {
      await addProduct(data)
      onNotify('Producto creado y publicado en el menú')
    }
    setModalState({ open: false, product: null })
  }

  const handleToggleAvailability = async (product) => {
    const wasAvailable = product.available !== false
    try {
      await toggleProductAvailability(product.id)
      onNotify(
        wasAvailable
          ? `“${product.name}” marcado como Agotado`
          : `“${product.name}” disponible nuevamente`,
      )
    } catch (err) {
      onNotify(err.message || 'No se pudo cambiar la disponibilidad', 'error')
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteProduct(id)
      setConfirmDeleteId(null)
      onNotify('Producto eliminado')
    } catch (err) {
      onNotify(err.message || 'No se pudo eliminar el producto', 'error')
    }
  }

  return (
    <div className="space-y-4">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="flex-1 flex items-center gap-2 px-3.5 py-2.5 bg-white rounded-xl border border-stone-200 focus-within:ring-2 focus-within:ring-orange-600">
          <Search className="h-4 w-4 text-stone-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar producto o categoría..."
            className="w-full bg-transparent text-sm outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-stone-400 hover:text-stone-700 cursor-pointer"
              aria-label="Limpiar búsqueda"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setModalState({ open: true, product: null })}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#DC4F08] text-white text-sm font-semibold shadow-xs cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Nuevo producto</span>
        </button>
      </div>

      {/* Summary bar */}
      <div className="flex items-center justify-between text-xs text-stone-500 px-1">
        <span>
          {filtered.length}{' '}
          {filtered.length === 1 ? 'producto' : 'productos'}
        </span>
        <span>
          {products.filter((p) => p.available === false).length} agotados
        </span>
      </div>

      {/* Product List */}
      <div className="space-y-2.5">
        {filtered.map((product) => {
          const isAvailable = product.available !== false
          const isConfirming = confirmDeleteId === product.id

          return (
            <div
              key={product.id}
              className={`bg-white rounded-2xl border border-stone-200/90 p-3.5 transition-opacity ${
                isAvailable ? '' : 'bg-stone-50'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="relative h-18 w-18 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    className={`h-full w-full object-cover ${
                      isAvailable ? '' : 'grayscale opacity-60'
                    }`}
                  />
                  {product.recommended && (
                    <span
                      className="absolute top-1 left-1 h-5 w-5 rounded-full bg-white/95 flex items-center justify-center shadow-xs"
                      title="Destacado en Recomendados"
                    >
                      <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm text-stone-900 truncate">
                        {product.name}
                      </h3>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 font-medium">
                          {categoryMap[product.categoryId] || 'Sin categoría'}
                        </span>
                        <span className="font-bold text-[#EA580C]">
                          {formatPrice(product.price)}
                        </span>
                        {product.extras?.length > 0 && (
                          <span className="text-stone-400">
                            · {product.extras.length} extras
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quick controls row */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(product)}
                      className="inline-flex items-center gap-2 cursor-pointer select-none"
                      role="switch"
                      aria-checked={isAvailable}
                    >
                      <span
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          isAvailable ? 'bg-emerald-500' : 'bg-stone-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                            isAvailable ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          isAvailable ? 'text-emerald-700' : 'text-stone-500'
                        }`}
                      >
                        {isAvailable ? 'Disponible' : 'Agotado'}
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDelete(product.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-stone-100 text-stone-700 text-xs font-semibold cursor-pointer"
                          >
                            No
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setModalState({ open: true, product })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Editar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(product.id)}
                            className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            aria-label={`Eliminar ${product.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center">
            <p className="text-sm font-semibold text-stone-700">
              No se encontraron productos
            </p>
            <p className="text-xs text-stone-500 mt-1">
              Crea un producto nuevo o prueba otra búsqueda.
            </p>
          </div>
        )}
      </div>

      {modalState.open && (
        <ProductFormModal
          key={modalState.product?.id || 'new'}
          product={modalState.product}
          categories={categories}
          onSave={handleSave}
          onClose={() => setModalState({ open: false, product: null })}
        />
      )}
    </div>
  )
}
