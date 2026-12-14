import { useEffect, useState } from 'react'
import { client, health, type HealthStatus } from '@call-calendar/api'
import './App.css'

client.setConfig({ baseUrl: window.location.origin })

function App() {
  const [status, setStatus] = useState<HealthStatus | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    health({ throwOnError: true })
      .then(({ data }) => {
        if (!cancelled) setStatus(data)
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const state = error ? 'error' : status ? 'ok' : 'loading'
  const text =
    error ?? (status ? `API: ${status.status}` : 'Проверяем состояние API…')

  return (
    <main className="container">
      <h1>Календарь звонков</h1>
      <p className="subtitle">
        Каркас приложения: Fastify на сервере, React + Vite на клиенте.
      </p>
      <p className="health" data-state={state}>
        {text}
      </p>
    </main>
  )
}

export default App
