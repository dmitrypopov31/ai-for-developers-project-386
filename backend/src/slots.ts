import type { Meeting } from './store.ts'

/** Рабочее время Владельца: ежедневно 09:00–18:00 UTC. */
const WORK_START_MS = 9 * 60 * 60 * 1000
const WORK_END_MS = 18 * 60 * 60 * 1000

/** Шаг Слотов: 15 минут. */
const SLOT_STEP_MS = 15 * 60 * 1000

const DAY_MS = 24 * 60 * 60 * 1000

/** Окно записи: с завтрашнего дня до сегодня+14 включительно. */
const WINDOW_DAYS = 14

type ParsedDate = { ok: true; dateStartMs: number } | { ok: false; message: string }

/** День задаётся календарной датой YYYY-MM-DD; результат — начало суток в UTC. */
export function parseDateParam(value: unknown): ParsedDate {
  const match = typeof value === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) : null
  if (match === null) {
    return { ok: false, message: 'Дата должна быть календарной датой в формате YYYY-MM-DD' }
  }

  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const dateStartMs = Date.UTC(year, month - 1, day)
  const check = new Date(dateStartMs)
  const isRealCalendarDate =
    check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day
  if (!isRealCalendarDate) {
    return { ok: false, message: 'Дата должна быть реальной календарной датой в формате YYYY-MM-DD' }
  }

  return { ok: true, dateStartMs }
}

/** Сутки даты в ISO-метках: полуоткрытый интервал для запроса занятости. */
export function dayRange(dateStartMs: number): { fromIso: string; toIso: string } {
  return {
    fromIso: new Date(dateStartMs).toISOString(),
    toIso: new Date(dateStartMs + DAY_MS).toISOString(),
  }
}

/** Дата внутри окна записи: завтра .. сегодня+14 включительно (по часам «сейчас»). */
export function isWithinBookingWindow(dateStartMs: number, now: Date): boolean {
  const todayStartMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const firstBookableMs = todayStartMs + DAY_MS
  const lastBookableMs = todayStartMs + WINDOW_DAYS * DAY_MS
  return dateStartMs >= firstBookableMs && dateStartMs <= lastBookableMs
}

/**
 * Свободные Слоты на дату: времена начала Встречи целиком в рабочем времени
 * и не пересекающие занятые интервалы. Пересечение — по полуоткрытой семантике:
 * примыкание Слота к Встрече допустимо.
 */
export function computeFreeSlots(
  dateStartMs: number,
  durationMinutes: number,
  busy: ReadonlyArray<Pick<Meeting, 'start' | 'end'>>,
): string[] {
  const durationMs = durationMinutes * 60 * 1000
  const workEndMs = dateStartMs + WORK_END_MS
  const slots: string[] = []

  for (let startMs = dateStartMs + WORK_START_MS; startMs + durationMs <= workEndMs; startMs += SLOT_STEP_MS) {
    const endMs = startMs + durationMs
    const isBusy = busy.some((meeting) => {
      const meetingStartMs = Date.parse(meeting.start)
      const meetingEndMs = Date.parse(meeting.end)
      return startMs < meetingEndMs && endMs > meetingStartMs
    })
    if (!isBusy) {
      slots.push(new Date(startMs).toISOString())
    }
  }

  return slots
}
