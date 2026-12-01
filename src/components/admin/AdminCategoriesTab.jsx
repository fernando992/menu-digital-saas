import { useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export function AdminCategoriesTab({ onNotify }) {
  const {
    categories,
    products,
    addCategory,
    updateCategory,
    deleteCategory,
    moveCategory,
  } = useTheme()

  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')
  const [busy, setBusy] = useState(false)

  const editableCategories = categories.filter((c) => c.id !== 'all')

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!newName.trim() || busy) return
    setBusy(true)
    try {
      await addCategory(newName)
      setNewName('')
      onNotify('Categoría agregada')
    } catch (err) {
      onNotify(err.message || 'No se pudo crear la categoría', 'error')
    } finally {
      setBusy(false)
    }
  }

  const startEdit = (cat) => {
    setEditingId(cat.id)
    setEditingName(cat.name)
  }

  const saveEdit = async (id) => {
    if (!editingName.trim() || busy) return
    setBusy(true)
    try {
      await updateCategory(id, editingName)
      setEditingId(null)
      onNotify('Nombre de categoría actualizado')
    } catch (err) {
      onNotify(err.message || 'No se pudo actualizar la categoría', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleMove = async (id, direction) => {
    if (busy) return
    setBusy(true)
    try {
      await moveCategory(id, direction)
    } catch (err) {
      onNotify(err.message || 'Error al reordenar categorías', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (cat) => {
    if (busy) return
    setBusy(true)
    try {
      await deleteCategory(cat.id)
      onNotify(`Categoría “${cat.name}” eliminada`)
    } catch (err) {
      onNotify(err.message || 'No se pudo eliminar la categoría', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Create Category */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2.5"
      >
        <label
          htmlFor="new-category"
          className="block text-xs font-bold uppercase tracking-wider text-stone-500"
        >
          Nueva categoría
        </label>
        <div className="flex gap-2">
          <input
            id="new-category"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ej. Postres, Entradas, Combos..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#DC4F08] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Crear</span>
          </button>
        </div>
      </form>

      {/* Reorderable List */}
      <div className="space-y-2">
        <p className="text-xs text-stone-500 px-1">
          Usa las flechas para cambiar el orden en que aparecen las pestañas en
          tu menú.
        </p>

        {editableCategories.map((cat, idx) => {
          const count = products.filter((p) => p.categoryId === cat.id).length
          const isEditing = editingId === cat.id

          return (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-stone-200 p-3.5 flex items-center justify-between gap-2.5"
            >
              {/* Reorder Arrows */}
              <div className="flex flex-col gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleMove(cat.id, 'up')}
                  disabled={idx === 0 || busy}
                  className="h-7 w-7 rounded-lg bg-stone-100 hover:bg-stone-200 disabled:opacity-30 flex items-center justify-center cursor-pointer disabled:cursor-default"
                  aria-label={`Subir ${cat.name}`}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(cat.id, 'down')}
                  disabled={idx === editableCategories.length - 1 || busy}
                  className="h-7 w-7 rounded-lg bg-stone-100 hover:bg-stone-200 disabled:opacity-30 flex items-center justify-center cursor-pointer disabled:cursor-default"
                  aria-label={`Bajar ${cat.name}`}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Name or Inline Input */}
              <div className="flex-1 min-w-0">
                {isEditing ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(cat.id)
                        if (e.key === 'Escape') setEditingId(null)
                      }}
                      autoFocus
                      className="w-full px-3 py-1.5 rounded-lg border border-orange-500 text-sm outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => saveEdit(cat.id)}
                      className="p-1.5 rounded-lg bg-emerald-600 text-white cursor-pointer"
                      aria-label="Guardar nombre"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="p-1.5 rounded-lg bg-stone-100 text-stone-600 cursor-pointer"
                      aria-label="Cancelar"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="font-semibold text-sm text-stone-900 truncate">
                      {cat.name}
                    </p>
                    <p className="text-xs text-stone-500">
                      {count} {count === 1 ? 'producto' : 'productos'}
                    </p>
                  </div>
                )}
              </div>

              {/* Edit / Delete Actions */}
              {!isEditing && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(cat)}
                    className="p-2 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                    aria-label={`Editar ${cat.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    disabled={editableCategories.length <= 1 || busy}
                    className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                    aria-label={`Eliminar ${cat.name}`}
                    title={
                      editableCategories.length <= 1
                        ? 'Debe existir al menos una categoría'
                        : 'Eliminar categoría'
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
