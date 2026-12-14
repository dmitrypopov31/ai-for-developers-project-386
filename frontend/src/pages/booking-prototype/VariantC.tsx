// PROTOTYPE (вопрос #6), вариант C — «Дневной календарь»: сетка рабочего дня
// 09:00–18:00 с шагом 15 минут; занятые интервалы закрашены, длительность
// выбранной Встречи видна длиной выделения; форма — в модальном окне.
import { useMemo, useState } from 'react'
import {
  bookMeeting,
  busyFor,
  intervalLabel,
  MEETING_TYPES,
  minutesToLabel,
  slotsFor,
  WORK_END,
  WORK_START,
  windowDays,
  type MeetingType,
} from './mocks'
import './prototype.css'

export const VARIANT_C_NAME = 'Дневной календарь'

const ROWS: number[] = []
for (let t = WORK_START; t < WORK_END; t += 15) ROWS.push(t)

export default function VariantC() {
  const days = useMemo(() => windowDays(), [])
  const [type, setType] = useState<MeetingType>(MEETING_TYPES[0])
  const [dayIndex, setDayIndex] = useState(0)
  const [selectedStart, setSelectedStart] = useState<number | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [conflict, setConflict] = useState<string | null>(null)
  const [booked, setBooked] = useState<string | null>(null)

  const day = days[dayIndex]
  const busy = busyFor(dayIndex)
  const freeSlots = slotsFor(dayIndex, type.durationMinutes)

  const isBusy = (t: number) => busy.some((b) => b.start < t + 15 && t < b.end)
  const isSelected = (t: number) =>
    selectedStart !== null && t >= selectedStart && t < selectedStart + type.durationMinutes

  const submit = () => {
    if (selectedStart === null) return
    const result = bookMeeting(dayIndex, selectedStart, type.durationMinutes)
    if (result.ok) {
      setBooked(
        `${type.title} · ${day.weekday}, ${day.label} · ${intervalLabel(selectedStart, type.durationMinutes)}`,
      )
      setModalOpen(false)
      setSelectedStart(null)
    } else {
      setConflict(result.message)
      setSelectedStart(null)
      setModalOpen(false)
    }
  }

  return (
    <div className="bp-c">
      <div className="bp-c-types">
        {MEETING_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`bp-chip ${type.id === t.id ? 'bp-selected' : ''}`}
            onClick={() => {
              setType(t)
              setSelectedStart(null)
              setConflict(null)
            }}
          >
            {t.title} · {t.durationMinutes} мин
          </button>
        ))}
      </div>

      <div className="bp-c-header">
        <button
          type="button"
          className="bp-nav"
          disabled={dayIndex === 0}
          onClick={() => {
            setDayIndex((i) => i - 1)
            setSelectedStart(null)
            setConflict(null)
          }}
          aria-label="Предыдущий день"
        >
          ←
        </button>
        <span className="bp-c-date">
          {day.weekday}, {day.label}
        </span>
        <button
          type="button"
          className="bp-nav"
          disabled={dayIndex === days.length - 1}
          onClick={() => {
            setDayIndex((i) => i + 1)
            setSelectedStart(null)
            setConflict(null)
          }}
          aria-label="Следующий день"
        >
          →
        </button>
      </div>

      {conflict !== null && (
        <p className="bp-alert" role="alert">
          {conflict}
        </p>
      )}

      {booked !== null && (
        <section className="bp-success">
          <h2>Вы записаны!</h2>
          <p>{booked}</p>
          <p>
            {name} · {email}
          </p>
          <button type="button" className="bp-primary" onClick={() => setBooked(null)}>
            Записать ещё
          </button>
        </section>
      )}

      <div className="bp-c-grid">
        {ROWS.map((t) => (
          <div key={t} className="bp-c-row">
            <span className="bp-c-time">{t % 60 === 0 ? minutesToLabel(t) : ''}</span>
            <button
              type="button"
              className={[
                'bp-c-cell',
                isBusy(t) ? 'bp-c-busy' : '',
                freeSlots.includes(t) ? '' : 'bp-c-unavailable',
                isSelected(t) ? 'bp-selected' : '',
              ]
                .join(' ')
                .trim()}
              disabled={isBusy(t) || !freeSlots.includes(t)}
              onClick={() => setSelectedStart(t)}
            />
          </div>
        ))}
      </div>

      {selectedStart !== null && !modalOpen && (
        <div className="bp-c-pick">
          <span>{intervalLabel(selectedStart, type.durationMinutes)}</span>
          <button type="button" className="bp-primary" onClick={() => setModalOpen(true)}>
            Записаться
          </button>
        </div>
      )}

      {modalOpen && selectedStart !== null && (
        <div className="bp-modal-backdrop">
          <div className="bp-modal" role="dialog" aria-modal="true">
            <h2>Запись: {type.title}</h2>
            <p className="bp-summary">
              {day.weekday}, {day.label} · {intervalLabel(selectedStart, type.durationMinutes)}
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
                <input value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
              </label>
              <label>
                Email
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </label>
              <div className="bp-modal-actions">
                <button type="submit" className="bp-primary" disabled={name === '' || email === ''}>
                  Записаться
                </button>
                <button type="button" className="bp-ghost" onClick={() => setModalOpen(false)}>
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
