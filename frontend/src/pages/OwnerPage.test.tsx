import { fireEvent, render, screen, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createMeetingType,
  listMeetingTypes,
  listMeetings,
} from '@call-calendar/api'
import OwnerPage from './OwnerPage'

vi.mock('@call-calendar/api', () => ({
  client: { setConfig: vi.fn() },
  createMeetingType: vi.fn(),
  listMeetingTypes: vi.fn().mockResolvedValue({ data: [] }),
  listMeetings: vi.fn().mockResolvedValue({ data: [] }),
}))

describe('Страница Владельца', () => {
  beforeEach(() => {
    vi.mocked(listMeetingTypes).mockReset().mockResolvedValue({ data: [] })
    vi.mocked(listMeetings).mockReset().mockResolvedValue({ data: [] })
    vi.mocked(createMeetingType).mockReset()
  })

  afterEach(() => {
    cleanup()
  })

  it('показывает список Типов встреч', async () => {
    vi.mocked(listMeetingTypes).mockResolvedValue({
      data: [
        {
          id: 1,
          title: 'Знакомство',
          description: 'Первый звонок',
          durationMinutes: 30,
        },
        {
          id: 2,
          title: 'Консультация',
          description: null,
          durationMinutes: 60,
        },
      ],
    })

    render(
      <MemoryRouter>
        <OwnerPage />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Знакомство')).toBeTruthy()
    expect(screen.getByText('Первый звонок')).toBeTruthy()
    expect(screen.getByText('30 мин')).toBeTruthy()
    expect(screen.getByText('Консультация')).toBeTruthy()
    expect(screen.getByText('60 мин')).toBeTruthy()
  })

  it('показывает предстоящие Встречи с Типом, интервалом и Гостем', async () => {
    vi.mocked(listMeetings).mockResolvedValue({
      data: [
        {
          id: 1,
          meetingType: { id: 1, title: 'Знакомство', durationMinutes: 30 },
          start: '2026-12-15T09:00:00Z',
          end: '2026-12-15T09:30:00Z',
          guestName: 'Иван',
          guestEmail: 'ivan@example.com',
        },
        {
          id: 2,
          meetingType: { id: 2, title: 'Консультация', durationMinutes: 15 },
          start: '2026-12-15T10:00:00Z',
          end: '2026-12-15T10:15:00Z',
          guestName: 'Мария',
          guestEmail: 'maria@example.com',
        },
      ],
    })

    render(
      <MemoryRouter>
        <OwnerPage />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Знакомство')).toBeTruthy()
    const first = screen.getByText(
      '2026-12-15T09:00:00Z – 2026-12-15T09:30:00Z',
    )
    const second = screen.getByText(
      '2026-12-15T10:00:00Z – 2026-12-15T10:15:00Z',
    )
    expect(first).toBeTruthy()
    expect(
      first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(screen.getByText('Иван, ivan@example.com')).toBeTruthy()
    expect(screen.getByText('Мария, maria@example.com')).toBeTruthy()
  })

  it('создаёт Тип встречи через форму и обновляет список', async () => {
    vi.mocked(listMeetingTypes)
      .mockResolvedValueOnce({
        data: [
          {
            id: 1,
            title: 'Консультация',
            description: null,
            durationMinutes: 60,
          },
        ],
      })
      .mockResolvedValueOnce({
        data: [
          {
            id: 1,
            title: 'Консультация',
            description: null,
            durationMinutes: 60,
          },
          {
            id: 2,
            title: 'Знакомство',
            description: 'Первый звонок',
            durationMinutes: 30,
          },
        ],
      })
    vi.mocked(createMeetingType).mockResolvedValue({
      data: {
        id: 2,
        title: 'Знакомство',
        description: 'Первый звонок',
        durationMinutes: 30,
      },
    })

    render(
      <MemoryRouter>
        <OwnerPage />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Консультация')).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Название'), {
      target: { value: 'Знакомство' },
    })
    fireEvent.change(screen.getByLabelText('Описание'), {
      target: { value: 'Первый звонок' },
    })
    fireEvent.change(screen.getByLabelText('Длительность в минутах'), {
      target: { value: '30' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Создать' }))

    expect(await screen.findByText('Знакомство')).toBeTruthy()
    expect(screen.getByText('Первый звонок')).toBeTruthy()
    expect(createMeetingType).toHaveBeenCalledWith({
      body: {
        title: 'Знакомство',
        description: 'Первый звонок',
        durationMinutes: 30,
      },
    })
  })

  it('показывает сообщение сервера при ошибке 422 и не обновляет список', async () => {
    vi.mocked(createMeetingType).mockResolvedValue({
      error: { message: 'Название обязательно' },
    })

    render(
      <MemoryRouter>
        <OwnerPage />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Название'), {
      target: { value: 'Знакомство' },
    })
    fireEvent.change(screen.getByLabelText('Длительность в минутах'), {
      target: { value: '30' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Создать' }))

    expect(await screen.findByText('Название обязательно')).toBeTruthy()
    expect(listMeetingTypes).toHaveBeenCalledTimes(1)
  })

  it('не отправляет форму с пустым названием', async () => {
    render(
      <MemoryRouter>
        <OwnerPage />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Длительность в минутах'), {
      target: { value: '30' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Создать' }))

    expect(
      await screen.findByText('Название не может быть пустым'),
    ).toBeTruthy()
    expect(createMeetingType).not.toHaveBeenCalled()
  })

  it('не отправляет форму с некорректной длительностью', async () => {
    render(
      <MemoryRouter>
        <OwnerPage />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Название'), {
      target: { value: 'Знакомство' },
    })
    fireEvent.change(screen.getByLabelText('Длительность в минутах'), {
      target: { value: '3' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Создать' }))

    expect(
      await screen.findByText('Длительность — целое число минут от 5 до 540'),
    ).toBeTruthy()
    expect(createMeetingType).not.toHaveBeenCalled()
  })
})
