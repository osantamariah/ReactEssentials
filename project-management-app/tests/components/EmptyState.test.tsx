import { render, screen } from '@testing-library/react'
import { EmptyState } from '../../src/components/EmptyState'

describe('EmptyState', () => {
  it('renders title and message', () => {
    render(<EmptyState title="No project" message="Pick one" />)
    expect(screen.getByText('No project')).toBeTruthy()
    expect(screen.getByText('Pick one')).toBeTruthy()
  })

  it('renders an optional icon and action', () => {
    render(
      <EmptyState
        title="Nothing here"
        message="Try again"
        icon={<span data-testid="empty-icon">icon</span>}
        action={<button>Action</button>}
      />,
    )
    expect(screen.getByTestId('empty-icon')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Action' })).toBeTruthy()
  })
})