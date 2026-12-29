import { getTasks, createTask, updateTask, deleteTask } from '../../src/services/taskService'

describe('taskService', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('getTasks calls correct url', async () => {
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify([]), { status: 200 }))
    await getTasks(2)
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('/tasks?projectId=2'))
  })

  it('createTask posts', async () => {
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify({ id: 1 }), { status: 200 }))
    await createTask({ projectId: 2, text: 't', done: false })
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('/tasks'), expect.objectContaining({ method: 'POST' }))
  })

  it('updateTask patches', async () => {
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify({ id: 1 }), { status: 200 }))
    await updateTask(1, { done: true })
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('/tasks/1'), expect.objectContaining({ method: 'PATCH' }))
  })

  it('deleteTask deletes', async () => {
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue(new Response(null, { status: 204 }))
    await deleteTask(1)
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('/tasks/1'), expect.objectContaining({ method: 'DELETE' }))
  })
})