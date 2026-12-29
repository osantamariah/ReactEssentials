import { render, screen, fireEvent } from '@testing-library/react'
import '../../src/i18n'
import { ProjectTask } from '../../src/components/ProjectTask'

describe('ProjectTask extra', () => {
  it('deletes a task', () => {
    const onDelete = vi.fn()
    render(<ProjectTask tasks={[{ id: 1, projectId: 1, text: 'T1', done: false }]} onAdd={() => {}} onUpdate={() => {}} onDelete={onDelete} />)
    fireEvent.click(screen.getByText('Delete'))
    expect(onDelete).toHaveBeenCalledWith(1)
  })

  it('toggles done', () => {
    const onUpdate = vi.fn()
    render(<ProjectTask tasks={[{ id: 1, projectId: 1, text: 'T1', done: false }]} onAdd={() => {}} onUpdate={onUpdate} onDelete={() => {}} />)
    fireEvent.click(screen.getByText('T1'))
    expect(onUpdate).toHaveBeenCalledWith(1, { done: true })
  })
})