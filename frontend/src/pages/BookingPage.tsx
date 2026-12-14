import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  client,
  createMeeting,
  listMeetingTypeSlots,
  listMeetingTypes,
  type Meeting,
  type MeetingType,
} from '@call-calendar/api'
import BookingModal from './booking/BookingModal'
import DayCalendar from './booking/DayCalendar'
import SuccessPanel from './booking/SuccessPanel'
import { dayWindow, intervalLabel, isoMinutes } from './booking/time'
import './booking/booking.css'

client.setConfig({ baseUrl: window.location.origin })

export default function BookingPage() {
  const days = useMemo(() => dayWindow(), [])
  const [types, setTypes] = useState<MeetingType[]>([])
  const [selectedType, setSelectedType] = useState<MeetingType | null>(null)
  const [dayIndex, setDayIndex] = useState(0)
  const [slots, setSlots] = useState<string[]>([])
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [booked, setBooked] = useState<Meeting | null>(null)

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

  const selectType = (type: MeetingType) => {
    setSelectedType(type)
    setSelectedSlot(null)
  }

  const changeDay = (delta: number) => {
    setDayIndex((i) => i + delta)
    setSelectedSlot(null)
  }

  const submitBooking = async (guestName: string, guestEmail: string) => {
    if (selectedType === null || selectedSlot === null) return

    const { data } = await createMeeting({
      body: {
        meetingTypeId: selectedType.id,
        start: selectedSlot,
        guestName,
        guestEmail,
      },
    })

    if (data === undefined) return

    setBooked(data)
    setModalOpen(false)
    setSelectedSlot(null)
  }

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
            onClick={() => selectType(type)}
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
              onClick={() => changeDay(-1)}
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
              onClick={() => changeDay(1)}
            >
              →
            </button>
          </div>
          <DayCalendar
            slots={slots}
            durationMinutes={selectedType.durationMinutes}
            selectedSlot={selectedSlot}
            onSelect={setSelectedSlot}
          />
        </>
      )}
      {selectedType !== null && selectedSlot !== null && !modalOpen && (
        <div className="bk-pick">
          <span>{intervalLabel(isoMinutes(selectedSlot), selectedType.durationMinutes)}</span>
          <button type="button" className="bk-primary" onClick={() => setModalOpen(true)}>
            Записаться
          </button>
        </div>
      )}
      {modalOpen && selectedType !== null && selectedSlot !== null && (
        <BookingModal
          type={selectedType}
          day={days[dayIndex]}
          slot={selectedSlot}
          onSubmit={submitBooking}
          onCancel={() => setModalOpen(false)}
        />
      )}
      {booked !== null && <SuccessPanel meeting={booked} onAgain={() => setBooked(null)} />}
      <p>
        <Link to="/">На главную</Link>
      </p>
    </main>
  )
}
