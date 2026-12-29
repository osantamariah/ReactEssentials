import { render, screen, fireEvent } from '@testing-library/react'
import '../../src/i18n'
import { LoginForm } from '../../src/components/LoginForm'

describe('LoginForm', () => {
  it('renders inputs and submit', () => {
    render(<LoginForm onLogin={async () => true} />)
    expect(screen.getByText('Login')).toBeTruthy()
  })

  it('calls onLogin on submit', async () => {
    const onLogin = vi.fn().mockResolvedValue(true)
    render(<LoginForm onLogin={onLogin} />)
    fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: 'alice' } })
    // password input
    const pw = document.querySelector('input[type="password"]') as HTMLInputElement
    fireEvent.change(pw, { target: { value: 'alice123' } })
    fireEvent.click(screen.getByText('Login'))
    expect(onLogin).toHaveBeenCalled()
  })
})