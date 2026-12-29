import { renderHook, act } from '@testing-library/react'
import { toast } from 'react-toastify'
import { useProjects } from '../../src/hooks/useProjects'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

describe('useProjects extra', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('updates a project', async () => {
    const fetchMock = vi.spyOn(global, 'fetch')
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: 1, userId: 1, title: 'P1' }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: 1, userId: 1, title: 'P2' }), { status: 200 }))
    const { result } = renderHook(() => useProjects(1))
    await act(async () => {})
    await act(async () => { await result.current.updateProject(1, { title: 'P2' }) })
    expect(result.current.projects[0].title).toBe('P2')
  })

  it('deletes a project', async () => {
    const fetchMock = vi.spyOn(global, 'fetch')
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: 1, userId: 1, title: 'P1' }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
    const { result } = renderHook(() => useProjects(1))
    await act(async () => {})
    await act(async () => { await result.current.deleteProject(1) })
    expect(result.current.projects).toHaveLength(0)
  })

  it('handles fetch error', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(new Response('err', { status: 500 }))
    const { result } = renderHook(() => useProjects(1))
    await act(async () => {})
    expect(result.current.error).toBeTruthy()
  })

  it('shows one success toast when adding a project', async () => {
    const success = vi.spyOn(toast, 'success').mockImplementation(() => '1')
    const error = vi.spyOn(toast, 'error').mockImplementation(() => '1')
    const project = { id: 1, userId: 1, title: 'P1', description: '', dueDate: '' }
    const created = { id: 2, userId: 1, title: 'P2', description: '', dueDate: '' }
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(json([project]))
      .mockResolvedValueOnce(json(created))
      .mockResolvedValueOnce(json([project, created]))

    const { result } = renderHook(() => useProjects(1))
    await act(async () => {})
    await act(async () => {
      await result.current.addProject(created)
    })

    expect(success).toHaveBeenCalledTimes(1)
    expect(success).toHaveBeenCalledWith('Project created')
    expect(error).not.toHaveBeenCalled()
    expect(result.current.projects.map((p) => p.id)).toEqual([1, 2])
  })

  it('shows one error toast and keeps projects when creation fails', async () => {
    const success = vi.spyOn(toast, 'success').mockImplementation(() => '1')
    const error = vi.spyOn(toast, 'error').mockImplementation(() => '1')
    const project = { id: 1, userId: 1, title: 'P1', description: '', dueDate: '' }
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(json([project]))
      .mockResolvedValueOnce(new Response('err', { status: 500 }))

    const { result } = renderHook(() => useProjects(1))
    await act(async () => {})

    await act(async () => {
      await expect(
        result.current.addProject({
          userId: 1,
          title: 'New',
          description: '',
          dueDate: '',
        }),
      ).rejects.toThrow('err')
    })

    expect(success).not.toHaveBeenCalled()
    expect(error).toHaveBeenCalledTimes(1)
    expect(error).toHaveBeenCalledWith('err')
    expect(result.current.projects).toEqual([project])
  })
})