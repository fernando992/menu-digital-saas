import {
  isSupabaseConfigured,
  MENU_IMAGES_BUCKET,
  supabase,
} from '../lib/supabase'

/**
 * Redimensiona una imagen en el navegador usando Canvas a un máximo de 800px de ancho
 * manteniendo su proporción original y la comprime en formato .webp (calidad 0.80).
 */
export function compressImageToWebp(
  file,
  { maxWidth = 800, quality = 0.8 } = {},
) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('El archivo seleccionado no es una imagen válida.'))
      return
    }

    const objectUrl = URL.createObjectURL(file)
    const img = new Image()

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('No se pudo procesar la imagen seleccionada.'))
    }

    img.onload = () => {
      URL.revokeObjectURL(objectUrl)

      const scale = img.width > maxWidth ? maxWidth / img.width : 1
      const width = Math.max(1, Math.round(img.width * scale))
      const height = Math.max(1, Math.round(img.height * scale))

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height

      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Tu navegador no soporta compresión en Canvas.'))
        return
      }

      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, width, height)

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('No se pudo generar el archivo .webp optimizado.'))
            return
          }
          resolve({ blob, width, height })
        },
        'image/webp',
        quality,
      )
    }

    img.src = objectUrl
  })
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Error leyendo imagen comprimida.'))
    reader.onload = () => resolve(String(reader.result))
    reader.readAsDataURL(blob)
  })
}

/**
 * Comprime la imagen a .webp (máx. 800px de ancho, calidad 0.80) y la sube al bucket público
 * 'menu-images' en Supabase Storage con caché de 1 año (cacheControl: '31536000'),
 * retornando su URL pública lista para guardar.
 * Si Supabase aún no está configurado en .env, retorna un Data URL .webp local.
 */
export async function uploadMenuImage(file, folder = 'products') {
  const { blob } = await compressImageToWebp(file, {
    maxWidth: 800,
    quality: 0.8,
  })

  if (!isSupabaseConfigured || !supabase) {
    return blobToDataUrl(blob)
  }

  const safeFolder = folder.replace(/[^a-z0-9-_]/gi, '') || 'general'
  const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  const filePath = `${safeFolder}/${uniqueId}.webp`

  const { error: uploadError } = await supabase.storage
    .from(MENU_IMAGES_BUCKET)
    .upload(filePath, blob, {
      contentType: 'image/webp',
      cacheControl: '31536000',
      upsert: true,
    })

  if (uploadError) {
    throw new Error(
      `Error al subir imagen a Supabase Storage (${MENU_IMAGES_BUCKET}): ${uploadError.message}`,
    )
  }

  const { data } = supabase.storage
    .from(MENU_IMAGES_BUCKET)
    .getPublicUrl(filePath)

  if (!data?.publicUrl) {
    throw new Error('No se pudo obtener la URL pública de la imagen.')
  }

  return data.publicUrl
}
