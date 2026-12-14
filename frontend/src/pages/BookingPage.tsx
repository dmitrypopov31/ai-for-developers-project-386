import { Link, useSearchParams } from 'react-router-dom'
import PrototypeSwitcher from './booking-prototype/PrototypeSwitcher'
import VariantA, { VARIANT_A_NAME } from './booking-prototype/VariantA'
import VariantB, { VARIANT_B_NAME } from './booking-prototype/VariantB'
import VariantC, { VARIANT_C_NAME } from './booking-prototype/VariantC'

// PROTOTYPE (вопрос #6): три варианта Страницы записи, переключение через
// ?variant=A|B|C на существующем маршруте /booking. Без параметра — прежняя
// заглушка. Это бросовый код: после выбора варианта уходит на отдельную ветку.

const VARIANTS = [
  { key: 'A', name: VARIANT_A_NAME },
  { key: 'B', name: VARIANT_B_NAME },
  { key: 'C', name: VARIANT_C_NAME },
]

export default function BookingPage() {
  const [searchParams] = useSearchParams()
  const variant = searchParams.get('variant')

  if (variant === null) {
    return (
      <main className="container">
        <h1>Страница записи</h1>
        <p className="subtitle">Страница записи в разработке</p>
        <Link to="/">На главную</Link>
      </main>
    )
  }

  return (
    <main className="container bp-wide">
      <h1>Страница записи</h1>
      <p className="subtitle">Прототип (вопрос #6): как Гость видит слоты, длительность и конфликт</p>
      {variant === 'B' ? <VariantB /> : variant === 'C' ? <VariantC /> : <VariantA />}
      <PrototypeSwitcher variants={VARIANTS} current={variant} />
      <p>
        <Link to="/">На главную</Link>
      </p>
    </main>
  )
}
