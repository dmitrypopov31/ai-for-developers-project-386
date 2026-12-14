import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import BookingPage from './BookingPage'

describe('Страница записи (заглушка)', () => {
  it('сообщает, что страница в разработке, и ведёт на главную', () => {
    render(
      <MemoryRouter>
        <BookingPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('Страница записи в разработке.')).toBeTruthy()

    const homeLink = screen.getByRole('link', { name: 'На главную' })
    expect(homeLink.getAttribute('href')).toBe('/')
  })
})
