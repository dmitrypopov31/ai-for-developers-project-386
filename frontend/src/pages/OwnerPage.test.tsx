import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { listMeetingTypes } from '@call-calendar/api'
import OwnerPage from './OwnerPage'

vi.mock('@call-calendar/api', () => ({
  client: { setConfig: vi.fn() },
  createMeetingType: vi.fn(),
  listMeetingTypes: vi.fn().mockResolvedValue({ data: [] }),
  listMeetings: vi.fn().mockResolvedValue({ data: [] }),
}))

describe('Страница Владельца', () => {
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
})
