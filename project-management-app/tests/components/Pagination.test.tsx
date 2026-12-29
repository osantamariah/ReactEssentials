import { render, screen, fireEvent } from '@testing-library/react'
import { Pagination } from '../../src/components/Pagination'

describe('Pagination', () => {
  it('renders nothing when totalPages <= 1', () => {
    const { container } = render(<Pagination page={1} totalPages={1} onChange={() => {}} />)
    expect(container.firstChild).toBeNull()
  })

  it('calls onChange when clicking next', () => {
    const onChange = vi.fn()
    render(<Pagination page={1} totalPages={3} onChange={onChange} />)
    fireEvent.click(screen.getByText('Next'))
    expect(onChange).toHaveBeenCalledWith(2)
  })

  it('calls onChange when clicking previous', () => {
    const onChange = vi.fn()
    render(<Pagination page={2} totalPages={3} onChange={onChange} />)
    fireEvent.click(screen.getByText('Prev'))
    expect(onChange).toHaveBeenCalledWith(1)
  })

  it('disables previous on the first page and next on the last page', () => {
    const { unmount } = render(
      <Pagination page={1} totalPages={3} onChange={() => {}} />,
    )
    expect(screen.getByText('Prev').hasAttribute('disabled')).toBe(true)
    expect(screen.getByText('Next').hasAttribute('disabled')).toBe(false)
    unmount()

    render(<Pagination page={3} totalPages={3} onChange={() => {}} />)
    expect(screen.getByText('Prev').hasAttribute('disabled')).toBe(false)
    expect(screen.getByText('Next').hasAttribute('disabled')).toBe(true)
  })
})