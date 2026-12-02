import { cx } from './cx'

type Props = { src: string; poster?: string; title: string; compact?: boolean }

/** Vídeo de execução do exercício (MP4 em loop, mudo), mostrado inteiro na largura disponível. */
export function DemoVideo({ src, poster, title, compact }: Props) {
  return (
    <div className={cx('bb-sheet-media', 'has-video', compact && 'is-compact')}>
      <video src={src} poster={poster} autoPlay loop muted playsInline aria-label={`Demonstração: ${title}`} />
    </div>
  )
}
