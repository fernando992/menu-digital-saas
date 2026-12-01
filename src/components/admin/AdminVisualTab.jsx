import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  ExternalLink,
  ImagePlus,
  Plus,
  Save,
} from 'lucide-react'
import { getShapeClasses, useTheme } from '../../context/ThemeContext'
import { THEME_PRESETS } from '../../data/mockMenu'
import { uploadMenuImage } from '../../utils/imageUpload'
import { getContrastColor } from '../../utils/whatsapp'

const SHAPE_OPTIONS = [
  {
    id: 'rounded',
    label: 'Bordes Redondeados',
    desc: 'Suave y moderno',
    previewClass: 'rounded-2xl',
  },
  {
    id: 'square',
    label: 'Cuadrado Minimalista',
    desc: 'Recto y editorial',
    previewClass: 'rounded-none',
  },
  {
    id: 'pill',
    label: 'Circular / Cápsula',
    desc: 'Curvas orgánicas',
    previewClass: 'rounded-full',
  },
]

const LAYOUT_OPTIONS = [
  {
    id: 'list-compact',
    label: 'Lista Compacta',
    desc: 'Foto izquierda + info',
  },
  {
    id: 'grid-2',
    label: 'Cuadrícula 2 Col',
    desc: 'Catálogo visual',
  },
  {
    id: 'hero-large',
    label: 'Tarjetas Grandes',
    desc: 'Foto panorámica',
  },
]

export function AdminVisualTab({ onNotify }) {
  const navigate = useNavigate()
  const { theme, store, saveBrandAndTheme } = useTheme()

  const [draftTheme, setDraftTheme] = useState(theme)
  const [draftAvatar, setDraftAvatar] = useState(store.avatarUrl)
  const [draftCover, setDraftCover] = useState(store.coverUrl)
  const [uploadingField, setUploadingField] = useState(null)
  const [saving, setSaving] = useState(false)

  const previewShapes = getShapeClasses(draftTheme.cardShape)
  const primaryText = getContrastColor(draftTheme.primaryColor)

  const handleImageUpload = async (field, file) => {
    if (!file) return
    const tempUrl = URL.createObjectURL(file)
    const prevValue = field === 'cover' ? draftCover : draftAvatar

    if (field === 'cover') setDraftCover(tempUrl)
    if (field === 'avatar') setDraftAvatar(tempUrl)

    setUploadingField(field)
    try {
      const publicUrl = await uploadMenuImage(file, 'brand')
      if (field === 'cover') setDraftCover(publicUrl)
      if (field === 'avatar') setDraftAvatar(publicUrl)
      onNotify(
        field === 'cover'
          ? 'Portada optimizada (.webp) y subida'
          : 'Logo optimizado (.webp) y subido',
      )
    } catch (err) {
      if (field === 'cover') setDraftCover(prevValue)
      if (field === 'avatar') setDraftAvatar(prevValue)
      onNotify(err.message || 'No se pudo subir la imagen', 'error')
    } finally {
      URL.revokeObjectURL(tempUrl)
      setUploadingField(null)
    }
  }

  const commitChanges = async () => {
    setSaving(true)
    try {
      await saveBrandAndTheme(draftTheme, {
        avatarUrl: draftAvatar.trim() || store.avatarUrl,
        coverUrl: draftCover.trim() || store.coverUrl,
      })
      return true
    } catch (err) {
      onNotify(err.message || 'Error al guardar el diseño', 'error')
      return false
    } finally {
      setSaving(false)
    }
  }

  const handleSave = async () => {
    const ok = await commitChanges()
    if (ok) onNotify('Diseño y marca guardados en Supabase')
  }

  const handleSaveAndPreview = async () => {
    const ok = await commitChanges()
    if (ok) navigate('/')
  }

  return (
    <div className="space-y-6">
      {/* LIVE MINI PREVIEW */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Vista previa en vivo
          </h2>
          <span className="text-[11px] font-medium text-stone-400">
            Se actualiza al instante
          </span>
        </div>

        <div
          className={`overflow-hidden border border-black/10 shadow-xs ${
            draftTheme.cardShape === 'square' ? 'rounded-none' : 'rounded-2xl'
          }`}
          style={{
            backgroundColor: draftTheme.bgColor,
            color: draftTheme.textColor,
          }}
        >
          {/* Mini Cover with exact bottom gradient melting into bgColor */}
          <div className="relative h-28 w-full overflow-hidden">
            <img
              src={draftCover}
              alt="Portada"
              className="h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to bottom, rgba(28,25,23,0.18) 0%, transparent 40%, ${draftTheme.bgColor} 100%)`,
              }}
            />
          </div>

          <div className="px-4 -mt-8 pb-4 relative">
            <div
              className="h-14 w-14 rounded-full overflow-hidden shadow-sm"
              style={{
                border: `3px solid ${draftTheme.bgColor}`,
                backgroundColor: draftTheme.cardBgColor,
              }}
            >
              <img
                src={draftAvatar}
                alt="Logo"
                className="h-full w-full object-cover"
              />
            </div>

            <p className="font-editorial text-base font-bold mt-1.5">
              {store.name}
            </p>

            {/* Sample card matching cardLayout + cardShape */}
            <div
              className={`mt-3 ${
                draftTheme.cardLayout === 'grid-2'
                  ? 'grid grid-cols-2 gap-2'
                  : 'space-y-2'
              }`}
            >
              {[
                { name: 'Doble Smash Trufada', price: '$11.50' },
                ...(draftTheme.cardLayout === 'grid-2'
                  ? [{ name: 'Flat White Especial', price: '$4.00' }]
                  : []),
              ].map((sample) =>
                draftTheme.cardLayout === 'list-compact' ? (
                  <div
                    key={sample.name}
                    className={`p-2.5 border border-black/8 flex items-center gap-3 ${previewShapes.card}`}
                    style={{ backgroundColor: draftTheme.cardBgColor }}
                  >
                    <div
                      className={`h-12 w-12 shrink-0 bg-stone-200 overflow-hidden ${previewShapes.imageCompact}`}
                    >
                      <img
                        src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=70"
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate">
                        {sample.name}
                      </p>
                      <p
                        className="text-xs font-bold mt-1"
                        style={{ color: draftTheme.primaryColor }}
                      >
                        {sample.price}
                      </p>
                    </div>
                    <span
                      className={`h-7 w-7 flex items-center justify-center shrink-0 ${previewShapes.button}`}
                      style={{
                        backgroundColor: draftTheme.primaryColor,
                        color: primaryText,
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </div>
                ) : (
                  <div
                    key={sample.name}
                    className={`overflow-hidden border border-black/8 ${previewShapes.card}`}
                    style={{ backgroundColor: draftTheme.cardBgColor }}
                  >
                    <div
                      className={`w-full overflow-hidden bg-stone-200 ${
                        draftTheme.cardLayout === 'hero-large'
                          ? 'h-24'
                          : 'h-20'
                      }`}
                    >
                      <img
                        src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=70"
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">
                          {sample.name}
                        </p>
                        <p
                          className="text-xs font-bold"
                          style={{ color: draftTheme.primaryColor }}
                        >
                          {sample.price}
                        </p>
                      </div>
                      <span
                        className={`h-6 w-6 flex items-center justify-center shrink-0 ${previewShapes.button}`}
                        style={{
                          backgroundColor: draftTheme.primaryColor,
                          color: primaryText,
                        }}
                      >
                        <Plus className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* BRAND IMAGES (LOGO & COVER) */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Imágenes de Marca (.webp máx. 1000px en bucket menu-images)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Logo / Avatar */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-stone-700">
              Foto de Perfil (Logo)
            </p>
            <div className="flex items-center gap-3">
              <img
                src={draftAvatar}
                alt="Logo actual"
                className="h-14 w-14 rounded-full object-cover border border-stone-200 shrink-0"
              />
              <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-semibold cursor-pointer hover:bg-stone-800">
                <ImagePlus className="h-4 w-4" />
                <span>
                  {uploadingField === 'avatar'
                    ? 'Subiendo .webp...'
                    : 'Cambiar logo'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingField !== null}
                  onChange={(e) =>
                    handleImageUpload('avatar', e.target.files?.[0])
                  }
                  className="sr-only"
                />
              </label>
            </div>
            <input
              type="url"
              value={
                draftAvatar.startsWith('data:') ||
                draftAvatar.startsWith('blob:')
                  ? ''
                  : draftAvatar
              }
              onChange={(e) => setDraftAvatar(e.target.value)}
              placeholder="O pega URL del logo..."
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>

          {/* Cover */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-stone-700">
              Foto de Portada
            </p>
            <div className="flex items-center gap-3">
              <img
                src={draftCover}
                alt="Portada actual"
                className="h-14 w-20 rounded-xl object-cover border border-stone-200 shrink-0"
              />
              <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-semibold cursor-pointer hover:bg-stone-800">
                <ImagePlus className="h-4 w-4" />
                <span>
                  {uploadingField === 'cover'
                    ? 'Subiendo .webp...'
                    : 'Cambiar portada'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingField !== null}
                  onChange={(e) =>
                    handleImageUpload('cover', e.target.files?.[0])
                  }
                  className="sr-only"
                />
              </label>
            </div>
            <input
              type="url"
              value={
                draftCover.startsWith('data:') || draftCover.startsWith('blob:')
                  ? ''
                  : draftCover
              }
              onChange={(e) => setDraftCover(e.target.value)}
              placeholder="O pega URL de la portada..."
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>
        </div>
      </section>

      {/* COLOR PALETTE + 5 ONE-CLICK PRESETS */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Paleta de Colores
        </h2>

        <div>
          <p className="text-xs font-semibold text-stone-700 mb-2">
            Paletas predefinidas (1 clic)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {THEME_PRESETS.map((preset) => {
              const isSelected =
                draftTheme.primaryColor.toLowerCase() ===
                  preset.primaryColor.toLowerCase() &&
                draftTheme.bgColor.toLowerCase() ===
                  preset.bgColor.toLowerCase()
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    setDraftTheme((prev) => ({
                      ...prev,
                      primaryColor: preset.primaryColor,
                      bgColor: preset.bgColor,
                      cardBgColor: preset.cardBgColor,
                      textColor: preset.textColor,
                    }))
                  }
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                    isSelected
                      ? 'border-stone-900 bg-stone-50 ring-1 ring-stone-900'
                      : 'border-stone-200 hover:border-stone-400'
                  }`}
                >
                  <div className="flex -space-x-1.5 shrink-0">
                    <span
                      className="h-5 w-5 rounded-full border border-black/15"
                      style={{ backgroundColor: preset.primaryColor }}
                    />
                    <span
                      className="h-5 w-5 rounded-full border border-black/15"
                      style={{ backgroundColor: preset.bgColor }}
                    />
                  </div>
                  <span className="text-xs font-semibold leading-tight flex-1">
                    {preset.name}
                  </span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 text-stone-900 shrink-0" />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          {[
            { key: 'primaryColor', label: 'Color Principal' },
            { key: 'bgColor', label: 'Color de Fondo' },
            { key: 'cardBgColor', label: 'Color de Tarjetas' },
            { key: 'textColor', label: 'Color de Texto' },
          ].map((field) => (
            <label
              key={field.key}
              className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF8F5] border border-stone-200 cursor-pointer"
            >
              <div className="min-w-0">
                <span className="block text-xs font-semibold text-stone-800 truncate">
                  {field.label}
                </span>
                <span className="text-[11px] font-mono text-stone-500 uppercase">
                  {draftTheme[field.key]}
                </span>
              </div>
              <input
                type="color"
                value={draftTheme[field.key]}
                onChange={(e) =>
                  setDraftTheme((prev) => ({
                    ...prev,
                    [field.key]: e.target.value,
                  }))
                }
                className="h-8 w-8 rounded-lg border-0 bg-transparent cursor-pointer shrink-0"
              />
            </label>
          ))}
        </div>
      </section>

      {/* CARD SHAPE VISUAL SELECTOR */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Forma de Tarjetas
        </h2>
        <div className="grid grid-cols-3 gap-2.5">
          {SHAPE_OPTIONS.map((opt) => {
            const active = draftTheme.cardShape === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  setDraftTheme((prev) => ({ ...prev, cardShape: opt.id }))
                }
                className={`p-3 rounded-2xl border text-center flex flex-col items-center gap-2 transition-all cursor-pointer ${
                  active
                    ? 'border-[#EA580C] bg-orange-50/60 ring-1 ring-[#EA580C]'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <div
                  className={`h-8 w-12 border-2 ${opt.previewClass}`}
                  style={{
                    borderColor: active ? '#EA580C' : '#78716C',
                    backgroundColor: active ? '#FFEDD5' : '#F5F5F4',
                  }}
                />
                <div>
                  <p className="text-xs font-bold leading-tight">{opt.label}</p>
                  <p className="text-[10px] text-stone-500 mt-0.5">
                    {opt.desc}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* CARD LAYOUT VISUAL SELECTOR */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Distribución del Menú
        </h2>
        <div className="grid grid-cols-3 gap-2.5">
          {LAYOUT_OPTIONS.map((opt) => {
            const active = draftTheme.cardLayout === opt.id
            const stroke = active ? '#EA580C' : '#A8A29E'
            const fill = active ? '#FFEDD5' : '#E7E5E4'
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  setDraftTheme((prev) => ({ ...prev, cardLayout: opt.id }))
                }
                className={`p-3 rounded-2xl border text-center flex flex-col items-center gap-2 transition-all cursor-pointer ${
                  active
                    ? 'border-[#EA580C] bg-orange-50/60 ring-1 ring-[#EA580C]'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <div className="h-11 w-14 rounded-lg border border-stone-200 bg-white p-1.5 flex flex-col justify-center gap-1">
                  {opt.id === 'list-compact' && (
                    <>
                      <div className="flex items-center gap-1">
                        <span
                          className="h-3.5 w-3.5 rounded-sm shrink-0"
                          style={{
                            backgroundColor: fill,
                            border: `1px solid ${stroke}`,
                          }}
                        />
                        <span className="h-1.5 flex-1 rounded-full bg-stone-300" />
                      </div>
                      <div className="flex items-center gap-1">
                        <span
                          className="h-3.5 w-3.5 rounded-sm shrink-0"
                          style={{
                            backgroundColor: fill,
                            border: `1px solid ${stroke}`,
                          }}
                        />
                        <span className="h-1.5 flex-1 rounded-full bg-stone-300" />
                      </div>
                    </>
                  )}
                  {opt.id === 'grid-2' && (
                    <div className="grid grid-cols-2 gap-1 h-full">
                      <span
                        className="rounded-sm"
                        style={{
                          backgroundColor: fill,
                          border: `1px solid ${stroke}`,
                        }}
                      />
                      <span
                        className="rounded-sm"
                        style={{
                          backgroundColor: fill,
                          border: `1px solid ${stroke}`,
                        }}
                      />
                    </div>
                  )}
                  {opt.id === 'hero-large' && (
                    <div className="flex flex-col gap-1 h-full">
                      <span
                        className="flex-1 rounded-sm"
                        style={{
                          backgroundColor: fill,
                          border: `1px solid ${stroke}`,
                        }}
                      />
                      <span className="h-1.5 w-3/4 rounded-full bg-stone-300" />
                    </div>
                  )}
                </div>

                <div>
                  <p className="text-xs font-bold leading-tight">{opt.label}</p>
                  <p className="text-[10px] text-stone-500 mt-0.5">
                    {opt.desc}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* STICKY ACTION BUTTONS */}
      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
        <button
          type="button"
          disabled={saving || uploadingField !== null}
          onClick={handleSave}
          className="flex-1 py-3.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#DC4F08] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Guardando...' : 'Guardar cambios'}</span>
        </button>
        <button
          type="button"
          disabled={saving || uploadingField !== null}
          onClick={handleSaveAndPreview}
          className="flex-1 py-3.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
        >
          <ExternalLink className="h-4 w-4" />
          <span>Ver cómo queda mi menú</span>
        </button>
      </div>
    </div>
  )
}
