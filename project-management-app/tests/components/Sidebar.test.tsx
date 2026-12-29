import { render, screen, fireEvent } from '@testing-library/react'
import { Sidebar } from '../../src/components/Sidebar'

describe('Sidebar', () => {
  it('renders projects and calls onSelect', () => {
    const onSelect = vi.fn()
    render(<Sidebar projects={[{ id: 1, title: 'P1' }]} selectedId={null} onSelect={onSelect} onCreate={() => {}} />)
    fireEvent.click(screen.getByText('P1'))
    expect(onSelect).toHaveBeenCalledWith(1)
  })
})