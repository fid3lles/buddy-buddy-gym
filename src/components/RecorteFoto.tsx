import { Check, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from './ui'
import { Portal } from './ui/Portal'
import { useModal } from './ui/useModal'

/** Lado da foto salva (JPEG quadrado; o avatar a mostra em círculo). */
const LADO_SAIDA = 256
const ZOOM_MAX = 4
/** Folga entre a borda da área e o círculo. */
const FOLGA = 16

type Props = { src: string; onCancel: () => void; onConfirm: (fotoDataUrl: string) => void }
type Estado = { x: number; y: number; zoom: number }

/**
 * Recorte da foto de perfil: a imagem fica sob uma máscara circular; arrastar move, o controle de zoom (ou a roda do
 * mouse, ou pinça com dois dedos) aproxima. A imagem sempre cobre o círculo inteiro. Ao confirmar, gera um JPEG de 256px.
 */
export function RecorteFoto({ src, onCancel, onConfirm }: Props) {
  const ref = useModal<HTMLDivElement>(true, onCancel)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [erro, setErro] = useState(false)
  const [area] = useState(() => Math.min(window.innerWidth - 32, 360))
  const diametro = area - FOLGA * 2
  const [est, setEst] = useState<Estado>({ x: 0, y: 0, zoom: 1 })
  const ponteiros = useRef(new Map<number, { x: number; y: number }>())
  const pinca = useRef<{ dist: number; zoom: number } | null>(null)
  const [arrastando, setArrastando] = useState(false)

  useEffect(() => {
    const i = new Image()
    i.onload = () => {
      setImg(i)
      // Começa centralizada, cobrindo o círculo.
      const s = diametro / Math.min(i.naturalWidth, i.naturalHeight)
      setEst({ zoom: 1, x: area / 2 - (i.naturalWidth * s) / 2, y: area / 2 - (i.naturalHeight * s) / 2 })
    }
    i.onerror = () => setErro(true)
    i.src = src
  }, [src, area, diametro])

  const escalaBase = img ? diametro / Math.min(img.naturalWidth, img.naturalHeight) : 1

  /** Mantém o círculo coberto pela imagem. */
  const limitar = (e: Estado): Estado => {
    if (!img) return e
    const zoom = Math.min(ZOOM_MAX, Math.max(1, e.zoom))
    const s = escalaBase * zoom
    const w = img.naturalWidth * s
    const h = img.naturalHeight * s
    const x = Math.min(FOLGA, Math.max(FOLGA + diametro - w, e.x))
    const y = Math.min(FOLGA, Math.max(FOLGA + diametro - h, e.y))
    return { x, y, zoom }
  }

  /** Zoom mantendo fixo o ponto (cx, cy) da área (por padrão, o centro do círculo). */
  const aplicarZoom = (novo: number, base = est, cx = area / 2, cy = area / 2) => {
    const z = Math.min(ZOOM_MAX, Math.max(1, novo))
    const r = z / base.zoom
    setEst(limitar({ zoom: z, x: cx - (cx - base.x) * r, y: cy - (cy - base.y) * r }))
  }

  const distancia = () => {
    const [a, b] = [...ponteiros.current.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    ponteiros.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (ponteiros.current.size === 2) pinca.current = { dist: distancia(), zoom: est.zoom }
    setArrastando(true)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const anterior = ponteiros.current.get(e.pointerId)
    if (!anterior) return
    const atual = { x: e.clientX, y: e.clientY }
    ponteiros.current.set(e.pointerId, atual)
    if (ponteiros.current.size === 2 && pinca.current) {
      const caixa = e.currentTarget.getBoundingClientRect()
      const [a, b] = [...ponteiros.current.values()]
      aplicarZoom(pinca.current.zoom * (distancia() / pinca.current.dist), est, (a.x + b.x) / 2 - caixa.left, (a.y + b.y) / 2 - caixa.top)
      return
    }
    setEst((s) => limitar({ ...s, x: s.x + atual.x - anterior.x, y: s.y + atual.y - anterior.y }))
  }
  const onPointerUp = (e: React.PointerEvent) => {
    ponteiros.current.delete(e.pointerId)
    if (ponteiros.current.size < 2) pinca.current = null
    if (ponteiros.current.size === 0) setArrastando(false)
  }
  const onWheel = (e: React.WheelEvent) => {
    const caixa = e.currentTarget.getBoundingClientRect()
    aplicarZoom(est.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1), est, e.clientX - caixa.left, e.clientY - caixa.top)
  }

  const confirmar = () => {
    if (!img) return
    const s = escalaBase * est.zoom
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = LADO_SAIDA
    const ctx = canvas.getContext('2d')!
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, (FOLGA - est.x) / s, (FOLGA - est.y) / s, diametro / s, diametro / s, 0, 0, LADO_SAIDA, LADO_SAIDA)
    onConfirm(canvas.toDataURL('image/jpeg', 0.85))
  }

  return (
    <Portal>
      <div ref={ref} className="pf-crop" role="dialog" aria-modal="true" aria-label="Ajustar foto" tabIndex={-1}>
        <div className="pf-crop-inner">
          <header className="pf-head">
            <button type="button" className="bb-icon-btn" aria-label="Cancelar" onClick={onCancel}>
              <X size={20} aria-hidden />
            </button>
            <h1>Ajustar foto</h1>
          </header>
          <p className="pf-help" style={{ margin: 0 }}>
            Arraste para posicionar e use o zoom para enquadrar o rosto no círculo.
          </p>
          {erro ? (
            <p className="pf-help">Não foi possível abrir essa imagem. Tente outra foto.</p>
          ) : (
            <div
              className={arrastando ? 'pf-crop-area is-dragging' : 'pf-crop-area'}
              style={{ width: area, height: area, ['--crop-pad' as string]: `${FOLGA}px` }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onWheel={onWheel}
            >
              {img && (
                <img
                  src={src}
                  alt=""
                  draggable={false}
                  style={{
                    width: img.naturalWidth,
                    height: img.naturalHeight,
                    transform: `translate(${est.x}px, ${est.y}px) scale(${escalaBase * est.zoom})`,
                  }}
                />
              )}
              <span className="pf-crop-mask" aria-hidden />
            </div>
          )}
          <label className="pf-crop-zoom">
            <ZoomOut size={18} aria-hidden />
            <input
              type="range"
              min={1}
              max={ZOOM_MAX}
              step={0.01}
              value={est.zoom}
              aria-label="Zoom"
              disabled={!img}
              onChange={(e) => aplicarZoom(Number(e.target.value))}
            />
            <ZoomIn size={18} aria-hidden />
          </label>
          <div className="pf-crop-actions">
            <Button variant="secondary" onClick={onCancel}>
              Cancelar
            </Button>
            <Button icon={Check} glow disabled={!img} onClick={confirmar}>
              Usar foto
            </Button>
          </div>
        </div>
      </div>
    </Portal>
  )
}
