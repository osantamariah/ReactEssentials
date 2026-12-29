import { render, screen } from '@testing-library/react'
import '../../src/i18n'
import { Header } from '../../src/components/Header'

describe('Header', () => {
  it('shows welcome with username', () => {
    render(<Header username="alice" onLogout={() => {}} />)
    expect(screen.getByText(/Welcome, alice/i)).toBeTruthy()
  })
})