import { renderHook, act } from '@testing-library/react'
import { useTasks } from '../../src/hooks/useTasks'

describe('useTasks', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('fetches tasks for project', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify([{ id: 1, projectId: 1, text: 'T1', done: false }]), { status: 200 }))
    const { result } = renderHook(() => useTasks(1))
    await act(async () => {})
    expect(result.current.tasks).toHaveLength(1)
  })

  it('adds a task and refetches', async () => {
    const fetchMock = vi.spyOn(global, 'fetch')
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: 2, projectId: 1, text: 'New', done: false }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: 2, projectId: 1, text: 'New', done: false }]), { status: 200 }))
    const { result } = renderHook(() => useTasks(1))
    await act(async () => {})
    await act(async () => { await result.current.addTask('New') })
    expect(result.current.tasks).toHaveLength(1)
    expect(result.current.tasks[0].text).toBe('New')
  })
})