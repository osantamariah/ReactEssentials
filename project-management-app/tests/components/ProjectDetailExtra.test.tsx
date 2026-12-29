import { render, screen, fireEvent } from '@testing-library/react'
import '../../src/i18n'
import { ProjectDetail } from '../../src/components/ProjectDetail'

describe('ProjectDetail extra', () => {
  const project = { id: 1, userId: 1, title: 'P1', description: 'desc', dueDate: '2027-01-01' }

  it('edits and saves', () => {
    const onUpdate = vi.fn()
    render(<ProjectDetail project={project} tasksCount={2} onDelete={() => {}} onUpdate={onUpdate} />)
    fireEvent.click(screen.getByText('Edit'))
    const input = screen.getByDisplayValue('P1')
    fireEvent.change(input, { target: { value: 'P2' } })
    fireEvent.click(screen.getByText('Save'))
    expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({ title: 'P2' }))
  })

  it('deletes', () => {
    const onDelete = vi.fn()
    render(<ProjectDetail project={project} tasksCount={2} onDelete={onDelete} onUpdate={() => {}} />)
    fireEvent.click(screen.getByText('Delete'))
    expect(onDelete).toHaveBeenCalled()
  })
})