import { renderHook, act } from '@testing-library/react'
import { useTasks } from '../../src/hooks/useTasks'

describe('useTasks extra', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('updates a task', async () => {
    const fetchMock = vi.spyOn(global, 'fetch')
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: 1, projectId: 1, text: 'T', done: false }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: 1, projectId: 1, text: 'T', done: true }), { status: 200 }))
    const { result } = renderHook(() => useTasks(1))
    await act(async () => {})
    await act(async () => { await result.current.updateTask(1, { done: true }) })
    expect(result.current.tasks[0].done).toBe(true)
  })

  it('deletes a task', async () => {
    const fetchMock = vi.spyOn(global, 'fetch')
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: 1, projectId: 1, text: 'T', done: false }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
    const { result } = renderHook(() => useTasks(1))
    await act(async () => {})
    await act(async () => { await result.current.deleteTask(1) })
    expect(result.current.tasks).toHaveLength(0)
  })

  it('handles fetch error', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(new Response('err', { status: 500 }))
    const { result } = renderHook(() => useTasks(1))
    await act(async () => {})
    expect(result.current.error).toBeTruthy()
  })
})