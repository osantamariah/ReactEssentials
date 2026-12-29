import { renderHook, act } from "@testing-library/react";
import { useAuth } from "../../src/hooks/useAuth";

describe("useAuth", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("starts logged out", () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.user).toBeNull();
  });

  it("logs in successfully", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify([{ id: 1, username: "alice" }]), {
        status: 200,
      }),
    );
    const { result } = renderHook(() => useAuth());
    let ok = false;
    await act(async () => {
      ok = await result.current.login("alice", "alice123");
    });
    expect(ok).toBe(true);
    expect(result.current.user).toEqual({ id: 1, username: "alice" });
  });
});
