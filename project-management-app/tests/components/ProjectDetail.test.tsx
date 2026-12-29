import { render, screen, fireEvent } from '@testing-library/react'
import '../../src/i18n'
import { ProjectDetail } from '../../src/components/ProjectDetail'

describe('ProjectDetail', () => {
  const project = { id: 1, userId: 1, title: 'P1', description: 'desc', dueDate: '2027-01-01' }

  it('renders project title', () => {
    render(<ProjectDetail project={project} tasksCount={2} onDelete={() => {}} onUpdate={() => {}} />)
    expect(screen.getByText('P1')).toBeTruthy()
  })

  it('calls onDelete', () => {
    const onDelete = vi.fn()
    render(<ProjectDetail project={project} tasksCount={2} onDelete={onDelete} onUpdate={() => {}} />)
    fireEvent.click(screen.getByText('Delete'))
    expect(onDelete).toHaveBeenCalled()
  })
})