import { Capacitor } from '@capacitor/core'
import { Camera, CameraDirection, MediaTypeSelection } from '@capacitor/camera'

/** true dentro do app iOS/Android (Capacitor); no navegador a foto vem do seletor de arquivos. */
export const appNativo = () => Capacitor.isNativePlatform()

/** Tamanho máximo pedido ao sistema: a foto ainda passa pelo recorte e vira um JPEG de 256 px. */
const LIMITE = 1600

/** Cancelar a galeria ou a câmera não é erro para o usuário. */
const cancelou = (e: unknown) => /cancel/i.test(e instanceof Error ? e.message : String(e))

export type ResultadoFoto = { src: string } | { cancelado: true } | { erro: true }

async function obter(fn: () => Promise<string | undefined>): Promise<ResultadoFoto> {
  try {
    const src = await fn()
    return src ? { src } : { cancelado: true }
  } catch (e) {
    return cancelou(e) ? { cancelado: true } : { erro: true }
  }
}

/** Abre a galeria do aparelho (plugin de câmera do Capacitor) e devolve um endereço que a tela de recorte consegue ler. */
export const escolherDaGaleria = () =>
  obter(async () => {
    const r = await Camera.chooseFromGallery({
      mediaType: MediaTypeSelection.Photo,
      limit: 1,
      quality: 90,
      targetWidth: LIMITE,
      targetHeight: LIMITE,
    })
    return r.results[0]?.webPath
  })

/** Abre a câmera frontal do aparelho. */
export const tirarFoto = () =>
  obter(async () => {
    const r = await Camera.takePhoto({
      quality: 90,
      targetWidth: LIMITE,
      targetHeight: LIMITE,
      correctOrientation: true,
      cameraDirection: CameraDirection.Front,
    })
    return r.webPath
  })
