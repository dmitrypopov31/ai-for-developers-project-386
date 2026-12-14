import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  client,
  createMeetingType,
  listMeetingTypes,
  listMeetings,
  type Meeting,
  type MeetingType,
} from '@call-calendar/api'

client.setConfig({ baseUrl: window.location.origin })

export default function OwnerPage() {
  const [types, setTypes] = useState<MeetingType[]>([])
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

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

  function refreshTypes() {
    listMeetingTypes().then(({ data }) => setTypes(data))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const body = {
      title: title.trim(),
      ...(description.trim() ? { description: description.trim() } : {}),
      durationMinutes: Number.parseInt(duration, 10),
    }
    const { data, error } = await createMeetingType({ body })
    if (error) {
      setFormError(error.message)
      return
    }
    if (data) {
      setFormError(null)
      setTitle('')
      setDescription('')
      setDuration('')
      refreshTypes()
    }
  }

  return (
    <main className="container">
      <h1>Страница Владельца</h1>
      <Link to="/">На главную</Link>
      <section>
        <h2>Новый Тип встречи</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Название
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <label>
            Описание
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
          <label>
            Длительность в минутах
            <input
              type="number"
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
            />
          </label>
          <button type="submit">Создать</button>
          {formError ? <p className="form-error">{formError}</p> : null}
        </form>
      </section>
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
