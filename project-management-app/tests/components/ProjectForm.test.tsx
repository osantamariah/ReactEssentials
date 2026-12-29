import { render, screen, fireEvent } from '@testing-library/react'
import '../../src/i18n'
import { ProjectForm } from '../../src/components/ProjectForm'

describe('ProjectForm', () => {
  it('renders fields', () => {
    render(<ProjectForm onSave={() => {}} onCancel={() => {}} />)
    expect(screen.getByText('Save')).toBeTruthy()
    expect(screen.getByText('Cancel')).toBeTruthy()
  })

  it('calls onSave with title', async () => {
    const onSave = vi.fn()
    render(<ProjectForm onSave={onSave} onCancel={() => {}} />)
    const titleInput = screen.getAllByRole('textbox')[0]
    fireEvent.change(titleInput, { target: { value: 'My Project' } })
    fireEvent.click(screen.getByText('Save'))
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ title: 'My Project' }))
  })
})