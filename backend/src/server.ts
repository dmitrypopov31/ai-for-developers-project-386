import Fastify, { type FastifyInstance } from 'fastify'
import { computeFreeSlots, dayRange, isWithinBookingWindow, parseDateParam } from './slots.ts'
import { createSqliteStore, type MeetingTypeStore, type NewMeetingType } from './store.ts'

/** Часы: «сейчас». Подставляются тестами для детерминированности. */
export type Now = () => Date

/** Зависимости фабрики сервера: хранилище и часы. */
export interface ServerDeps {
  store: MeetingTypeStore
  now: Now
}

type ParsedInput = { ok: true; value: NewMeetingType } | { ok: false; message: string }

/** Валидация тела создания Типа встречи: название, описание, длительность. */
function parseMeetingTypeInput(body: unknown): ParsedInput {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, message: 'Тело запроса должно быть JSON-объектом' }
  }

  const { title, description, durationMinutes } = body as Record<string, unknown>

  if (typeof title !== 'string' || title.trim() === '') {
    return { ok: false, message: 'Название типа встречи должно быть непустой строкой' }
  }
  if (title.length > 100) {
    return { ok: false, message: 'Название типа встречи не должно превышать 100 символов' }
  }

  if (description !== undefined && description !== null) {
    if (typeof description !== 'string') {
      return { ok: false, message: 'Описание типа встречи должно быть строкой' }
    }
    if (description.length > 500) {
      return { ok: false, message: 'Описание типа встречи не должно превышать 500 символов' }
    }
  }

  if (typeof durationMinutes !== 'number' || !Number.isInteger(durationMinutes)) {
    return { ok: false, message: 'Длительность типа встречи должна быть целым числом минут' }
  }
  if (durationMinutes < 5 || durationMinutes > 540) {
    return { ok: false, message: 'Длительность типа встречи должна быть от 5 до 540 минут' }
  }

  return {
    ok: true,
    value: { title, description: typeof description === 'string' ? description : null, durationMinutes },
  }
}

export function buildServer(deps: Partial<ServerDeps> = {}): FastifyInstance {
  const resolved: ServerDeps = {
    store: deps.store ?? createSqliteStore(process.env.DATABASE_PATH ?? 'calendar.db'),
    now: deps.now ?? (() => new Date()),
  }
  const server = Fastify({ logger: true })

  server.get('/api/health', async () => ({ status: 'ok' }))

  server.post('/api/meeting-types', async (request, reply) => {
    const parsed = parseMeetingTypeInput(request.body)
    if (!parsed.ok) {
      return await reply.code(422).send({ message: parsed.message })
    }
    const created = await resolved.store.createMeetingType(parsed.value)
    return await reply.code(201).send(created)
  })

  server.get('/api/meeting-types', async () => resolved.store.listMeetingTypes())

  server.get('/api/meeting-types/:id/slots', async (request, reply) => {
    const { id } = request.params as Record<string, string>
    const typeId = Number(id)
    if (!Number.isInteger(typeId)) {
      return await reply.code(404).send({ message: 'Тип встречи не найден' })
    }

    const type = await resolved.store.getMeetingType(typeId)
    if (type === null) {
      return await reply.code(404).send({ message: 'Тип встречи не найден' })
    }

    const date = (request.query as Record<string, unknown>).date
    const parsedDate = parseDateParam(date)
    if (!parsedDate.ok) {
      return await reply.code(422).send({ message: parsedDate.message })
    }
    if (!isWithinBookingWindow(parsedDate.dateStartMs, resolved.now())) {
      return await reply.code(422).send({
        message: 'Дата должна быть в окне записи: от завтрашнего дня до сегодня плюс 14 дней',
      })
    }

    const { fromIso, toIso } = dayRange(parsedDate.dateStartMs)
    const busy = await resolved.store.listMeetingsInRange(fromIso, toIso)

    return { slots: computeFreeSlots(parsedDate.dateStartMs, type.durationMinutes, busy) }
  })

  server.addHook('onClose', () => {
    resolved.store.close()
  })

  return server
}
