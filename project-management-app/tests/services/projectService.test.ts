import { getProjects, createProject, updateProject, deleteProject } from '../../src/services/projectService'

describe('projectService', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('getProjects calls correct url', async () => {
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify([]), { status: 200 }))
    await getProjects(1)
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('/projects?userId=1'))
  })

  it('createProject posts', async () => {
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify({ id: 1 }), { status: 200 }))
    await createProject({ userId: 1, title: 'T', description: '', dueDate: '' })
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('/projects'), expect.objectContaining({ method: 'POST' }))
  })

  it('updateProject patches', async () => {
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify({ id: 1 }), { status: 200 }))
    await updateProject(1, { title: 'X' })
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('/projects/1'), expect.objectContaining({ method: 'PATCH' }))
  })

  it('deleteProject deletes', async () => {
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue(new Response(null, { status: 204 }))
    await deleteProject(1)
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('/projects/1'), expect.objectContaining({ method: 'DELETE' }))
  })
})