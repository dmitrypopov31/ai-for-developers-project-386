import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createMeeting,
  listMeetingTypeSlots,
  listMeetingTypes,
  type Meeting,
  type MeetingType,
} from '@call-calendar/api'
import BookingPage from './BookingPage'

vi.mock('@call-calendar/api', () => ({
  client: { setConfig: vi.fn() },
  listMeetingTypes: vi.fn(),
  listMeetingTypeSlots: vi.fn(),
  createMeeting: vi.fn(),
}))

const catalog: MeetingType[] = [
  { id: 1, title: 'Знакомство', description: null, durationMinutes: 30 },
  { id: 2, title: 'Консультация', description: null, durationMinutes: 60 },
]

const bookedMeeting: Meeting = {
  id: 7,
  meetingType: { id: 1, title: 'Знакомство', durationMinutes: 30 },
  start: '2026-12-15T10:00:00.000Z',
  end: '2026-12-15T10:30:00.000Z',
  guestName: 'Мария',
  guestEmail: 'maria@example.com',
}

// Свободные времена начала (в минутах от полуночи UTC) по ключу «тип|дата».
// Сценарий на 2026-12-15: занято 09:00–09:30 и 10:30–17:00.
const freeStarts = new Map<string, number[]>()

function slotIso(date: string, minutes: number): string {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0')
  const m = String(minutes % 60).padStart(2, '0')
  return `${date}T${h}:${m}:00.000Z`
}

function setDay(date: string, typeId: number, starts: number[]): void {
  freeStarts.set(`${typeId}|${date}`, starts)
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.useFakeTimers({ toFake: ['Date'] })
  // «Сегодня» фиксировано: 2026-12-14, окно — с 2026-12-15 по 2026-12-28.
  vi.setSystemTime(new Date('2026-12-14T12:00:00.000Z'))

  setDay('2026-12-15', 1, [570, 585, 600, 1020, 1035, 1050])
  setDay('2026-12-15', 2, [570, 1020])
  setDay('2026-12-16', 1, [780])

  vi.mocked(listMeetingTypes).mockResolvedValue({ data: catalog, error: undefined })
  vi.mocked(listMeetingTypeSlots).mockImplementation((options) => {
    const key = `${options.path.id}|${options.query.date}`
    const starts = freeStarts.get(key) ?? []
    return Promise.resolve({ data: { slots: starts.map((s) => slotIso(options.query.date, s)) }, error: undefined })
  })
  vi.mocked(createMeeting).mockResolvedValue({ data: bookedMeeting, error: undefined })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('Страница записи', () => {
  it('показывает Каталог типов и запрашивает Слоты первого Типа на завтра', async () => {
    render(
      <MemoryRouter>
        <BookingPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Страница записи' })).toBeTruthy()

    const first = await screen.findByRole('button', { name: 'Знакомство · 30 мин' })
    expect(first.getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'Консультация · 60 мин' }).getAttribute('aria-pressed')).toBe(
      'false',
    )

    expect(listMeetingTypes).toHaveBeenCalledTimes(1)
    await waitFor(() => {
      expect(listMeetingTypeSlots).toHaveBeenCalledWith({
        path: { id: 1 },
        query: { date: '2026-12-15' },
      })
    })
  })

  it('рисует сетку 15 минут: свободные ячейки кликабельны, занятые закрашены, не помещающиеся приглушены', async () => {
    render(
      <MemoryRouter>
        <BookingPage />
      </MemoryRouter>,
    )

    // ждём, пока Слоты первого Типа применятся к сетке
    await waitFor(() => {
      expect(screen.getByRole('button', { name: '10:00' }).hasAttribute('disabled')).toBe(false)
    })

    const free = screen.getByRole('button', { name: '10:00' })
    expect(free.className).not.toContain('bk-busy')
    expect(screen.getByRole('button', { name: '09:30' }).hasAttribute('disabled')).toBe(false)

    const busy = screen.getByRole('button', { name: '09:00' })
    expect(busy.hasAttribute('disabled')).toBe(true)
    expect(busy.className).toContain('bk-busy')

    const busyMiddle = screen.getByRole('button', { name: '10:15' })
    expect(busyMiddle.hasAttribute('disabled')).toBe(true)
    expect(busyMiddle.className).toContain('bk-busy')

    const dimmed = screen.getByRole('button', { name: '17:45' })
    expect(dimmed.hasAttribute('disabled')).toBe(true)
    expect(dimmed.className).toContain('bk-dimmed')

    // подписи часов видны на часовых отметках, не на четвертях
    expect(screen.getByText('10:00')).toBeTruthy()
    expect(screen.queryByText('10:15')).toBeNull()
  })

  it('перестраивает календарь при выборе другого Типа', async () => {
    render(
      <MemoryRouter>
        <BookingPage />
      </MemoryRouter>,
    )

    await screen.findByRole('button', { name: '10:00' })

    fireEvent.click(screen.getByRole('button', { name: 'Консультация · 60 мин' }))

    expect(screen.getByRole('button', { name: 'Консультация · 60 мин' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'Знакомство · 30 мин' }).getAttribute('aria-pressed')).toBe('false')

    await waitFor(() => {
      expect(listMeetingTypeSlots).toHaveBeenCalledWith({
        path: { id: 2 },
        query: { date: '2026-12-15' },
      })
    })

    // у 60-минутного Типа на этот день свободны только 09:30 и 17:00
    await waitFor(() => {
      expect(screen.getByRole('button', { name: '09:30' }).hasAttribute('disabled')).toBe(false)
      const ten = screen.getByRole('button', { name: '10:00' })
      expect(ten.hasAttribute('disabled')).toBe(true)
      expect(ten.className).toContain('bk-busy')
    })
  })

  it('ходит по дням стрелками в пределах окна 14 дней', async () => {
    render(
      <MemoryRouter>
        <BookingPage />
      </MemoryRouter>,
    )

    await screen.findByRole('button', { name: '10:00' })

    const prev = screen.getByRole('button', { name: 'Предыдущий день' })
    const next = screen.getByRole('button', { name: 'Следующий день' })

    // первый день окна — назад хода нет
    expect(prev.hasAttribute('disabled')).toBe(true)
    expect(screen.getByText('вт, 15 дек.')).toBeTruthy()

    fireEvent.click(next)
    await waitFor(() => {
      expect(listMeetingTypeSlots).toHaveBeenCalledWith({
        path: { id: 1 },
        query: { date: '2026-12-16' },
      })
    })
    expect(screen.getByText('ср, 16 дек.')).toBeTruthy()
    expect(prev.hasAttribute('disabled')).toBe(false)

    // на второй день у 30-минутного Типа свободен только 13:00
    await waitFor(() => {
      expect(screen.getByRole('button', { name: '13:00' }).hasAttribute('disabled')).toBe(false)
      expect(screen.getByRole('button', { name: '10:00' }).hasAttribute('disabled')).toBe(true)
    })

    // доходим до последнего дня окна — вперёд хода нет
    for (let i = 0; i < 12; i++) {
      fireEvent.click(next)
    }
    await waitFor(() => {
      expect(listMeetingTypeSlots).toHaveBeenCalledWith({
        path: { id: 1 },
        query: { date: '2026-12-28' },
      })
    })
    expect(screen.getByText('пн, 28 дек.')).toBeTruthy()
    expect(next.hasAttribute('disabled')).toBe(true)
  })
})
