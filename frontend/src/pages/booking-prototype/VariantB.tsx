// PROTOTYPE (вопрос #6), вариант B — «Трёхпанельный конфигуратор»: каталог, дни
// и слоты видны одновременно. Ответ на вопрос о длительности: слот-чип показывает
// только время старта, интервал появляется в сводке над формой.
import { useMemo, useState } from 'react'
import {
  bookMeeting,
  intervalLabel,
  MEETING_TYPES,
  minutesToLabel,
  slotsFor,
  windowDays,
  type MeetingType,
} from './mocks'
import './prototype.css'

export const VARIANT_B_NAME = 'Трёхпанельный конфигуратор'

export default function VariantB() {
  const days = useMemo(() => windowDays(), [])
  const [type, setType] = useState<MeetingType | null>(null)
  const [dayIndex, setDayIndex] = useState<number | null>(null)
  const [start, setStart] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [conflict, setConflict] = useState<string | null>(null)
  const [booked, setBooked] = useState<{ title: string; when: string } | null>(null)

  const slots =
    type !== null && dayIndex !== null ? slotsFor(dayIndex, type.durationMinutes) : []
  const day = dayIndex !== null ? days[dayIndex] : null

  const submit = () => {
    if (type === null || day === null || start === null) return
    const result = bookMeeting(day.index, start, type.durationMinutes)
    if (result.ok) {
      setBooked({
        title: type.title,
        when: `${day.weekday}, ${day.label} · ${intervalLabel(start, type.durationMinutes)}`,
      })
    } else {
      setConflict(result.message)
      setStart(null)
    }
  }

  if (booked !== null) {
    return (
      <section className="bp-success">
        <h2>Вы записаны!</h2>
        <p>{booked.title}</p>
        <p>{booked.when}</p>
        <p>
          {name} · {email}
        </p>
        <button type="button" className="bp-primary" onClick={() => setBooked(null)}>
          Записать ещё одну встречу
        </button>
      </section>
    )
  }

  return (
    <div className="bp-b-layout">
      <section className="bp-b-pane">
        <h2>Тип встречи</h2>
        <div className="bp-b-catalog">
          {MEETING_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`bp-b-type ${type?.id === t.id ? 'bp-selected' : ''}`}
              onClick={() => {
                setType(t)
                setStart(null)
                setConflict(null)
              }}
            >
              <span className="bp-type-title">{t.title}</span>
              <span className="bp-badge">{t.durationMinutes} минут</span>
            </button>
          ))}
        </div>
      </section>

      <section className="bp-b-pane">
        <h2>День</h2>
        <div className="bp-b-days">
          {days.map((d) => (
            <button
              key={d.iso}
              type="button"
              className={`bp-b-day ${dayIndex === d.index ? 'bp-selected' : ''}`}
              onClick={() => {
                setDayIndex(d.index)
                setStart(null)
                setConflict(null)
              }}
            >
              <span>{d.weekday}</span>
              <span>{d.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="bp-b-pane">
        <h2>Время</h2>
        {type === null || day === null ? (
          <p className="bp-muted">Сначала выберите тип встречи и день</p>
        ) : (
          <>
            {slots.length === 0 && <p className="bp-muted">Свободных слотов нет</p>}
            <div className="bp-slots">
              {slots.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`bp-slot ${start === s ? 'bp-selected' : ''}`}
                  onClick={() => {
                    setStart(s)
                    setConflict(null)
                  }}
                >
                  {minutesToLabel(s)}
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      {type !== null && day !== null && start !== null && (
        <section className="bp-b-form">
          {conflict !== null && (
            <p className="bp-alert" role="alert">
              {conflict}
            </p>
          )}
          <p className="bp-summary">
            {type.title} · {type.durationMinutes} минут · {day.weekday}, {day.label} ·{' '}
            {intervalLabel(start, type.durationMinutes)}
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
        </section>
      )}
    </div>
  )
}
