import { render, screen, fireEvent } from '@testing-library/react'
import '../../src/i18n'
import { ProjectTask } from '../../src/components/ProjectTask'

describe('ProjectTask', () => {
  it('shows empty state when no tasks', () => {
    render(<ProjectTask tasks={[]} onAdd={() => {}} onUpdate={() => {}} onDelete={() => {}} />)
    expect(screen.getByText(/does not have any tasks/i)).toBeTruthy()
  })

  it('renders tasks and calls onAdd', () => {
    const onAdd = vi.fn()
    render(<ProjectTask tasks={[{ id: 1, projectId: 1, text: 'T1', done: false }]} onAdd={onAdd} onUpdate={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('T1')).toBeTruthy()
    const input = screen.getByPlaceholderText(/Add task/i)
    fireEvent.change(input, { target: { value: 'New task' } })
    fireEvent.click(screen.getAllByText('Add task')[0])
    expect(onAdd).toHaveBeenCalledWith('New task')
  })
})