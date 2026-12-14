import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  client,
  listMeetingTypes,
  listMeetings,
  type Meeting,
  type MeetingType,
} from '@call-calendar/api'

client.setConfig({ baseUrl: window.location.origin })

export default function OwnerPage() {
  const [types, setTypes] = useState<MeetingType[]>([])
  const [meetings, setMeetings] = useState<Meeting[]>([])

  useEffect(() => {
    let cancelled = false

    listMeetingTypes().then(({ data }) => {
      if (!cancelled) setTypes(data)
    })
    listMeetings().then(({ data }) => {
      if (!cancelled) setMeetings(data)
    })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main className="container">
      <h1>Страница Владельца</h1>
      <Link to="/">На главную</Link>
      <section>
        <h2>Типы встреч</h2>
        <ul>
          {types.map((type) => (
            <li key={type.id}>
              <h3>{type.title}</h3>
              <p>{type.durationMinutes} мин</p>
              {type.description ? <p>{type.description}</p> : null}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Предстоящие Встречи</h2>
        <ul>
          {meetings.map((meeting) => (
            <li key={meeting.id}>
              <h3>{meeting.meetingType.title}</h3>
              <p>
                {meeting.start} – {meeting.end}
              </p>
              <p>
                {meeting.guestName}, {meeting.guestEmail}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
