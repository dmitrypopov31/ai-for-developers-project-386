import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { client, listMeetingTypeSlots, listMeetingTypes, type MeetingType } from '@call-calendar/api'
import DayCalendar from './booking/DayCalendar'
import { dayWindow } from './booking/time'
import './booking/booking.css'

client.setConfig({ baseUrl: window.location.origin })

export default function BookingPage() {
  const days = useMemo(() => dayWindow(), [])
  const [types, setTypes] = useState<MeetingType[]>([])
  const [selectedType, setSelectedType] = useState<MeetingType | null>(null)
  const [dayIndex, setDayIndex] = useState(0)
  const [slots, setSlots] = useState<string[]>([])

  useEffect(() => {
    let cancelled = false

    listMeetingTypes().then(({ data }) => {
      if (!cancelled && data && data.length > 0) {
        setTypes(data)
        setSelectedType(data[0])
      }
    })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (selectedType === null) return

    let cancelled = false

    listMeetingTypeSlots({
      path: { id: selectedType.id },
      query: { date: days[dayIndex].iso },
    }).then(({ data }) => {
      if (!cancelled && data) setSlots(data.slots)
    })

    return () => {
      cancelled = true
    }
  }, [selectedType, dayIndex, days])

  return (
    <main className="container">
      <h1>Страница записи</h1>
      <div className="bk-types">
        {types.map((type) => (
          <button
            key={type.id}
            type="button"
            className="bk-chip"
            aria-pressed={selectedType?.id === type.id}
            onClick={() => setSelectedType(type)}
          >
            {type.title} · {type.durationMinutes} мин
          </button>
        ))}
      </div>
      {selectedType !== null && (
        <>
          <div className="bk-day">
            <button
              type="button"
              className="bk-nav"
              aria-label="Предыдущий день"
              disabled={dayIndex === 0}
              onClick={() => setDayIndex((i) => i - 1)}
            >
              ←
            </button>
            <span className="bk-day-label">
              {days[dayIndex].weekday}, {days[dayIndex].label}
            </span>
            <button
              type="button"
              className="bk-nav"
              aria-label="Следующий день"
              disabled={dayIndex === days.length - 1}
              onClick={() => setDayIndex((i) => i + 1)}
            >
              →
            </button>
          </div>
          <DayCalendar slots={slots} durationMinutes={selectedType.durationMinutes} />
        </>
      )}
      <p>
        <Link to="/">На главную</Link>
      </p>
    </main>
  )
}
