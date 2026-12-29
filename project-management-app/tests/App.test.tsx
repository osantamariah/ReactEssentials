import { render, screen } from '@testing-library/react'
import '../src/i18n'
import App from '../src/App'

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
    vi.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify([]), { status: 200 }))
  })

  it('shows login screen when not authenticated', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /Login/i })).toBeTruthy()
  })

  it('shows sidebar when authenticated', () => {
    localStorage.setItem('user', JSON.stringify({ id: 1, username: 'alice' }))
    render(<App />)
    expect(screen.getByText(/Your projects/i)).toBeTruthy()
  })
})