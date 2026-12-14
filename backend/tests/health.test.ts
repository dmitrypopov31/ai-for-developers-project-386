import { afterAll, describe, expect, it } from 'vitest'
import { client, health } from '@call-calendar/api'
import { buildServer } from '../src/server'

describe('GET /api/health', () => {
  const server = buildServer()

  afterAll(async () => {
    await server.close()
  })

  it('responds with HTTP 200 and {"status":"ok"} via the generated SDK', async () => {
    const baseUrl = await server.listen({ port: 0, host: '127.0.0.1' })
    client.setConfig({ baseUrl })

    const { data, response } = await health({ throwOnError: true })

    expect(response.status).toBe(200)
    expect(data).toEqual({ status: 'ok' })
  })
})
