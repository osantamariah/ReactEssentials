import { render, screen, fireEvent } from '@testing-library/react'
import '../../src/i18n'
import { LanguageSwitcher } from '../../src/components/LanguageSwitcher'

describe('LanguageSwitcher', () => {
  it('renders EN and ES', () => {
    render(<LanguageSwitcher />)
    expect(screen.getByText('EN')).toBeTruthy()
    expect(screen.getByText('ES')).toBeTruthy()
  })

  it('switches language on click', () => {
    render(<LanguageSwitcher />)
    fireEvent.click(screen.getByText('ES'))
    expect(screen.getByText('ES').className).toContain('font-bold')
  })

  it('switches back to English and persists the choice', () => {
    render(<LanguageSwitcher />)
    fireEvent.click(screen.getByText('ES'))
    fireEvent.click(screen.getByText('EN'))
    expect(screen.getByText('EN').className).toContain('font-bold')
    expect(localStorage.getItem('lang')).toBe('en')
  })
})