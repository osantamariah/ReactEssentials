import { renderHook, act } from '@testing-library/react'
import { useAuth } from '../../src/hooks/useAuth'

describe('useAuth extra', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('logs out', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify([{ id: 1, username: 'alice' }]), { status: 200 }))
    const { result } = renderHook(() => useAuth())
    await act(async () => { await result.current.login('alice', 'alice123') })
    act(() => { result.current.logout() })
    expect(result.current.user).toBeNull()
  })

  it('returns false on invalid login', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify([]), { status: 200 }))
    const { result } = renderHook(() => useAuth())
    let ok = true
    await act(async () => { ok = await result.current.login('x', 'y') })
    expect(ok).toBe(false)
  })
})