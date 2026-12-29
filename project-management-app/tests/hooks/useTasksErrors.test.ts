import { renderHook, act } from "@testing-library/react";
import { useTasks } from "../../src/hooks/useTasks";

const task = {
  id: 1,
  projectId: 1,
  text: "T1",
  done: false,
};

describe("useTasks error paths", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("keeps tasks when creation fails", async () => {
    const fetchMock = vi.spyOn(global, "fetch");
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify([task]), { status: 200 }),
      )
      .mockResolvedValueOnce(new Response("err", { status: 500 }));

    const { result } = renderHook(() => useTasks(1));
    await act(async () => {});

    await act(async () => {
      await result.current.addTask("New task");
    });

    expect(result.current.tasks).toEqual([task]);
  });

  it("keeps tasks when an update fails", async () => {
    const fetchMock = vi.spyOn(global, "fetch");
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify([task]), { status: 200 }),
      )
      .mockResolvedValueOnce(new Response("err", { status: 500 }));

    const { result } = renderHook(() => useTasks(1));
    await act(async () => {});

    await act(async () => {
      await result.current.updateTask(1, { done: true });
    });

    expect(result.current.tasks).toEqual([task]);
  });

  it("keeps tasks when deletion fails", async () => {
    const fetchMock = vi.spyOn(global, "fetch");
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify([task]), { status: 200 }),
      )
      .mockResolvedValueOnce(new Response("err", { status: 500 }));

    const { result } = renderHook(() => useTasks(1));
    await act(async () => {});

    await act(async () => {
      await result.current.deleteTask(1);
    });

    expect(result.current.tasks).toEqual([task]);
  });
});