import { useState } from 'react'
import { ImagePlus, Plus, Star, Trash2, X } from 'lucide-react'
import { uploadMenuImage } from '../../utils/imageUpload'
import { formatPrice } from '../../utils/whatsapp'

export function ProductFormModal({
  product,
  categories,
  onSave,
  onClose,
}) {
  const editableCategories = categories.filter((c) => c.id !== 'all')
  const defaultCategoryId =
    product?.categoryId || editableCategories[0]?.id || 'all'

  const [name, setName] = useState(product?.name || '')
  const [categoryId, setCategoryId] = useState(defaultCategoryId)
  const [price, setPrice] = useState(
    product?.price !== undefined ? String(product.price) : '',
  )
  const [description, setDescription] = useState(product?.description || '')
  const [recommended, setRecommended] = useState(Boolean(product?.recommended))
  const [image, setImage] = useState(product?.image || '')
  const [extras, setExtras] = useState(product?.extras || [])

  const [newExtraName, setNewExtraName] = useState('')
  const [newExtraPrice, setNewExtraPrice] = useState('')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Show immediate local preview while compressing to .webp and uploading to Supabase Storage
    const tempPreview = URL.createObjectURL(file)
    const previousImage = image
    setImage(tempPreview)
    setUploading(true)
    setError('')

    try {
      const publicUrl = await uploadMenuImage(file, 'products')
      setImage(publicUrl)
    } catch (err) {
      setImage(previousImage)
      setError(err.message || 'Error al subir la imagen.')
    } finally {
      URL.revokeObjectURL(tempPreview)
      setUploading(false)
    }
  }

  const handleAddExtra = () => {
    const trimmed = newExtraName.trim()
    if (!trimmed) return
    const parsedPrice = Math.max(0, Number(newExtraPrice) || 0)
    setExtras((prev) => [
      ...prev,
      {
        id: `extra-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        price: parsedPrice,
      },
    ])
    setNewExtraName('')
    setNewExtraPrice('')
  }

  const handleRemoveExtra = (extraId) => {
    setExtras((prev) => prev.filter((ex) => ex.id !== extraId))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (uploading) return
    if (!name.trim()) {
      setError('El nombre del producto es obligatorio.')
      return
    }
    const parsedPrice = Number(price)
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Ingresa un precio válido.')
      return
    }

    setSaving(true)
    setError('')
    try {
      await onSave({
        name: name.trim(),
        categoryId,
        price: parsedPrice,
        description: description.trim(),
        recommended,
        image: image.trim(),
        extras,
      })
    } catch (err) {
      setError(err.message || 'No se pudo guardar el producto.')
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-lg max-h-[92dvh] bg-[#FAF8F5] text-[#1C1917] rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-white border-b border-stone-200 flex items-center justify-between">
          <h2 className="font-editorial text-xl font-bold">
            {product ? 'Editar producto' : 'Nuevo producto'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full flex items-center justify-center border border-stone-200 cursor-pointer hover:bg-stone-100"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="overflow-y-auto flex-1 p-5 space-y-5">
            {/* Image upload + immediate preview */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                Foto del plato (se optimiza a .webp máx. 1000px)
              </label>
              <div className="bg-white rounded-2xl border border-stone-200 p-3 space-y-3">
                <div className="relative h-44 w-full rounded-xl overflow-hidden bg-stone-100 flex items-center justify-center">
                  {image ? (
                    <img
                      src={image}
                      alt="Vista previa"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-stone-400">
                      <ImagePlus className="h-8 w-8 mx-auto mb-1" />
                      <span className="text-xs">Sin imagen seleccionada</span>
                    </div>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-black/45 text-white text-xs font-semibold flex items-center justify-center">
                      Optimizando a .webp y subiendo...
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-semibold cursor-pointer hover:bg-stone-800 shrink-0">
                    <ImagePlus className="h-4 w-4" />
                    <span>{uploading ? 'Subiendo .webp...' : 'Subir foto'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploading}
                      onChange={handleImageFile}
                      className="sr-only"
                    />
                  </label>
                  <input
                    type="url"
                    value={
                      image.startsWith('data:') || image.startsWith('blob:')
                        ? ''
                        : image
                    }
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="O pega un enlace de imagen (https://...)"
                    className="flex-1 px-3 py-2 rounded-xl border border-stone-200 text-xs outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>
              </div>
            </div>

            {/* Basic info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Nombre del producto *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Doble Smash Clásica"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Categoría
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600"
                >
                  {editableCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Precio ($) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Descripción
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe los ingredientes para que provoque pedirlo..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm outline-none resize-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
            </div>

            {/* Recommended Checkbox */}
            <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-stone-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={recommended}
                onChange={(e) => setRecommended(e.target.checked)}
                className="h-5 w-5 accent-[#EA580C] rounded cursor-pointer"
              />
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-amber-500 fill-amber-500 shrink-0" />
                <div>
                  <span className="block text-sm font-semibold">
                    Destacar en Recomendados
                  </span>
                  <span className="block text-xs text-stone-500">
                    Aparecerá en el carrusel superior de la casa
                  </span>
                </div>
              </div>
            </label>

            {/* Extras Builder */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                Constructor de Extras / Adicionales
              </label>
              <div className="bg-white rounded-2xl border border-stone-200 p-3.5 space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newExtraName}
                    onChange={(e) => setNewExtraName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleAddExtra()
                      }
                    }}
                    placeholder="Ej. Extra Queso"
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600"
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newExtraPrice}
                    onChange={(e) => setNewExtraPrice(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleAddExtra()
                      }
                    }}
                    placeholder="$ 1.50"
                    className="w-24 px-3 py-2 rounded-xl border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600"
                  />
                  <button
                    type="button"
                    onClick={handleAddExtra}
                    className="px-3 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer hover:bg-stone-800 shrink-0"
                    aria-label="Agregar extra"
                  >
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Añadir</span>
                  </button>
                </div>

                {extras.length > 0 ? (
                  <ul className="divide-y divide-stone-100">
                    {extras.map((extra) => (
                      <li
                        key={extra.id}
                        className="py-2 flex items-center justify-between gap-2 text-sm"
                      >
                        <span className="font-medium truncate">
                          {extra.name}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-bold text-[#EA580C] tabular-nums">
                            {extra.price > 0
                              ? `+${formatPrice(extra.price)}`
                              : 'Gratis'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveExtra(extra.id)}
                            className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            aria-label={`Eliminar extra ${extra.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-stone-400 text-center py-1">
                    Aún no hay extras. Agrega adicionales opcionales arriba.
                  </p>
                )}
              </div>
            </div>

            {error && (
              <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}
          </div>

          <div className="p-4 bg-white border-t border-stone-200 flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 rounded-xl border border-stone-200 text-sm font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={uploading || saving}
              className="flex-1 py-3 px-4 rounded-xl bg-[#EA580C] hover:bg-[#DC4F08] disabled:opacity-60 text-white text-sm font-semibold shadow-xs cursor-pointer"
            >
              {saving
                ? 'Guardando...'
                : product
                  ? 'Guardar cambios'
                  : 'Crear producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
