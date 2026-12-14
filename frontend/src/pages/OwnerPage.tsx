import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { client, listMeetingTypes, type MeetingType } from '@call-calendar/api'

client.setConfig({ baseUrl: window.location.origin })

export default function OwnerPage() {
  const [types, setTypes] = useState<MeetingType[]>([])

  useEffect(() => {
    let cancelled = false

    listMeetingTypes().then(({ data }) => {
      if (!cancelled) setTypes(data)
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
    </main>
  )
}
