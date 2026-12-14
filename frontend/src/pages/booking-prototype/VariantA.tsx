// PROTOTYPE (вопрос #6), вариант A — «Мастер шагов»: один шаг на экране.
// Ответ на вопрос о длительности: слот-чип сразу показывает интервал «10:00–10:30».
import { useMemo, useState } from 'react'
import {
  bookMeeting,
  intervalLabel,
  MEETING_TYPES,
  slotsFor,
  windowDays,
  type MeetingType,
} from './mocks'
import './prototype.css'

export const VARIANT_A_NAME = 'Мастер шагов'

export default function VariantA() {
  const days = useMemo(() => windowDays(), [])
  const [step, setStep] = useState(0)
  const [type, setType] = useState<MeetingType | null>(null)
  const [dayIndex, setDayIndex] = useState<number | null>(null)
  const [start, setStart] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [conflict, setConflict] = useState<string | null>(null)

  const slots =
    type !== null && dayIndex !== null ? slotsFor(dayIndex, type.durationMinutes) : []
  const day = dayIndex !== null ? days[dayIndex] : null

  const submit = () => {
    if (type === null || dayIndex === null || start === null) return
    const result = bookMeeting(dayIndex, start, type.durationMinutes)
    if (result.ok) {
      setStep(4)
    } else {
      setConflict(result.message)
      setStart(null)
      setStep(2)
    }
  }

  return (
    <div className="bp-a">
      <p className="bp-step">Шаг {Math.min(step + 1, 4)} из 4</p>

      {step === 0 && (
        <section>
          <h2>Выберите тип встречи</h2>
          <div className="bp-type-list">
            {MEETING_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                className="bp-type-card"
                onClick={() => {
                  setType(t)
                  setStep(1)
                }}
              >
                <span className="bp-type-title">{t.title}</span>
                <span className="bp-type-desc">{t.description}</span>
                <span className="bp-badge">{t.durationMinutes} минут</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 1 && (
        <section>
          <h2>Выберите день</h2>
          <div className="bp-days">
            {days.map((d) => (
              <button
                key={d.iso}
                type="button"
                className="bp-day"
                onClick={() => {
                  setDayIndex(d.index)
                  setStep(2)
                }}
              >
                <span className="bp-day-weekday">{d.weekday}</span>
                <span>{d.label}</span>
              </button>
            ))}
          </div>
          <button type="button" className="bp-back" onClick={() => setStep(0)}>
            ← Назад
          </button>
        </section>
      )}

      {step === 2 && type !== null && day !== null && (
        <section>
          <h2>
            Свободное время · {type.title} · {type.durationMinutes} минут
          </h2>
          {conflict !== null && (
            <p className="bp-alert" role="alert">
              {conflict}
            </p>
          )}
          {slots.length === 0 && <p className="bp-muted">На этот день свободных слотов нет</p>}
          <div className="bp-slots">
            {slots.map((s) => (
              <button
                key={s}
                type="button"
                className="bp-slot"
                onClick={() => {
                  setStart(s)
                  setConflict(null)
                  setStep(3)
                }}
              >
                {intervalLabel(s, type.durationMinutes)}
              </button>
            ))}
          </div>
          <button type="button" className="bp-back" onClick={() => setStep(1)}>
            ← Назад
          </button>
        </section>
      )}

      {step === 3 && type !== null && day !== null && start !== null && (
        <section>
          <h2>Подтверждение</h2>
          <p className="bp-summary">
            {type.title} · {day.weekday}, {day.label} · {intervalLabel(start, type.durationMinutes)}
          </p>
          <form
            className="bp-form"
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            <label>
              Имя
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label>
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <button type="submit" className="bp-primary" disabled={name === '' || email === ''}>
              Записаться
            </button>
          </form>
          <button type="button" className="bp-back" onClick={() => setStep(2)}>
            ← Назад к слотам
          </button>
        </section>
      )}

      {step === 4 && type !== null && day !== null && start !== null && (
        <section className="bp-success">
          <h2>Вы записаны!</h2>
          <p>
            {type.title} · {day.weekday}, {day.label} · {intervalLabel(start, type.durationMinutes)}
          </p>
          <p>
            {name} · {email}
          </p>
        </section>
      )}
    </div>
  )
}
