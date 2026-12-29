import { render, screen } from '@testing-library/react'
import { Footer } from '../../src/components/Footer'

describe('Footer', () => {
  it('renders footer', () => {
    render(<Footer />)
    expect(screen.getByText(/Project Manager/i)).toBeTruthy()
  })
})