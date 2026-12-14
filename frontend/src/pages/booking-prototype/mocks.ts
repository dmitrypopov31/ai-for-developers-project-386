// PROTOTYPE (вопрос #6) — бросовые моки для вариантов Страницы записи.
// Не production-код: данные детерминированы, «сегодня» вычисляется на клиенте.

export interface MeetingType {
  id: number
  title: string
  description: string
  durationMinutes: number
}

export interface Interval {
  start: number // минуты от полуночи
  end: number
}

export interface DayInfo {
  index: number
  iso: string
  weekday: string
  label: string
}

export const MEETING_TYPES: MeetingType[] = [
  { id: 1, title: 'Знакомство', description: 'Короткая встреча, чтобы познакомиться и обсудить задачи', durationMinutes: 30 },
  { id: 2, title: 'Консультация', description: 'Разбор архитектуры и кода вашего проекта', durationMinutes: 60 },
  { id: 3, title: 'Экспресс-вопрос', description: 'Быстрый ответ на один конкретный вопрос', durationMinutes: 20 },
]

export const WORK_START = 9 * 60
export const WORK_END = 18 * 60

export function minutesToLabel(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function intervalLabel(startMinutes: number, durationMinutes: number): string {
  return `${minutesToLabel(startMinutes)}–${minutesToLabel(startMinutes + durationMinutes)}`
}

export function windowDays(): DayInfo[] {
  const days: DayInfo[] = []
  for (let i = 1; i <= 14; i++) {
    const d = new Date()
    d.setDate(d.getDate() + i)
    days.push({
      index: i - 1,
      iso: d.toISOString().slice(0, 10),
      weekday: d.toLocaleDateString('ru-RU', { weekday: 'short' }),
      label: d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
    })
  }
  return days
}

// Занятость: детерминированные интервалы на день.
const busyBase: Interval[] = [
  { start: 12 * 60, end: 13 * 60 },
  { start: 15 * 60 + 30, end: 16 * 60 + 30 },
]

const busyByDay = new Map<number, Interval[]>()

export function busyFor(dayIndex: number): Interval[] {
  let list = busyByDay.get(dayIndex)
  if (!list) {
    list = [...busyBase]
    if (dayIndex === 0) list.push({ start: 9 * 60, end: 9 * 60 + 30 }) // первый день — занятое утро
    busyByDay.set(dayIndex, list)
  }
  return list
}

function overlaps(a: Interval, b: Interval): boolean {
  return a.start < b.end && b.start < a.end
}

export function slotsFor(dayIndex: number, durationMinutes: number): number[] {
  const busy = busyFor(dayIndex)
  const slots: number[] = []
  for (let t = WORK_START; t + durationMinutes <= WORK_END; t += 15) {
    const candidate: Interval = { start: t, end: t + durationMinutes }
    if (!busy.some((b) => overlaps(candidate, b))) slots.push(t)
  }
  return slots
}

export type BookingResult = { ok: true } | { ok: false; message: string }

// Ловушка для демонстрации конфликта: слот 10:00 «занимает кто-то другой»
// между просмотром и подтверждением — 409, занятость обновляется.
export function bookMeeting(
  dayIndex: number,
  startMinutes: number,
  durationMinutes: number,
): BookingResult {
  if (startMinutes === 10 * 60) {
    busyFor(dayIndex).push({ start: 10 * 60, end: 10 * 60 + 30 })
    return { ok: false, message: 'Это время уже занято. Выберите другой слот' }
  }
  busyFor(dayIndex).push({ start: startMinutes, end: startMinutes + durationMinutes })
  return { ok: true }
}
