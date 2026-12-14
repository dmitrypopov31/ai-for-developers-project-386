// PROTOTYPE (вопрос #6) — плавающий переключатель вариантов.
// В продакшен-сборку не попадает: гейт по import.meta.env.PROD.
import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import './prototype.css'

export interface VariantInfo {
  key: string
  name: string
}

export default function PrototypeSwitcher({
  variants,
  current,
}: {
  variants: VariantInfo[]
  current: string
}) {
  const [, setSearchParams] = useSearchParams()

  const cycle = (dir: 1 | -1) => {
    const i = variants.findIndex((v) => v.key === current)
    const next = variants[(i + dir + variants.length) % variants.length]
    if (next !== undefined) {
      setSearchParams({ variant: next.key }, { replace: true })
    }
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target !== null &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return
      }
      if (event.key === 'ArrowLeft') cycle(-1)
      if (event.key === 'ArrowRight') cycle(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (import.meta.env.PROD) {
    return null
  }

  const info = variants.find((v) => v.key === current)

  return (
    <div className="bp-switcher">
      <button type="button" className="bp-switcher-btn" onClick={() => cycle(-1)} aria-label="Предыдущий вариант">
        ←
      </button>
      <span className="bp-switcher-label">
        {current} · {info?.name ?? '?'}
      </span>
      <button type="button" className="bp-switcher-btn" onClick={() => cycle(1)} aria-label="Следующий вариант">
        →
      </button>
    </div>
  )
}
