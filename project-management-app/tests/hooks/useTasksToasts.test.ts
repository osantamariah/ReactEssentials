import { renderHook, act } from "@testing-library/react";
import { toast } from "react-toastify";
import { useTasks } from "../../src/hooks/useTasks";

const task = { id: 1, projectId: 1, text: "T1", done: false };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

describe("useTasks toasts", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("shows exactly one success toast when updating a task", async () => {
    const success = vi.spyOn(toast, "success").mockImplementation(() => "1");
    const error = vi.spyOn(toast, "error").mockImplementation(() => "1");
    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce(json([task]))
      .mockResolvedValueOnce(json({ ...task, done: true }));

    const { result } = renderHook(() => useTasks(1));
    await act(async () => {});
    await act(async () => {
      await result.current.updateTask(1, { done: true });
    });

    expect(success).toHaveBeenCalledTimes(1);
    expect(success).toHaveBeenCalledWith("Task updated");
    expect(error).not.toHaveBeenCalled();
    expect(result.current.tasks[0].done).toBe(true);
  });

  it("shows one error toast when updating a task fails", async () => {
    const success = vi.spyOn(toast, "success").mockImplementation(() => "1");
    const error = vi.spyOn(toast, "error").mockImplementation(() => "1");
    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce(json([task]))
      .mockResolvedValueOnce(new Response('err', { status: 500 }));

    const { result } = renderHook(() => useTasks(1));
    await act(async () => {});
    await act(async () => {
      await result.current.updateTask(1, { done: true });
    });

    expect(success).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith("err");
    expect(result.current.tasks).toEqual([task]);
  });

  it("shows one success toast when adding a task", async () => {
    const success = vi.spyOn(toast, "success").mockImplementation(() => "1");
    const error = vi.spyOn(toast, "error").mockImplementation(() => "1");
    const created = { id: 2, projectId: 1, text: "New", done: false };
    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce(json([task]))
      .mockResolvedValueOnce(json(created))
      .mockResolvedValueOnce(json([task, created]));

    const { result } = renderHook(() => useTasks(1));
    await act(async () => {});
    await act(async () => {
      await result.current.addTask("New");
    });

    expect(success).toHaveBeenCalledTimes(1);
    expect(success).toHaveBeenCalledWith("Task added");
    expect(error).not.toHaveBeenCalled();
    expect(result.current.tasks).toHaveLength(2);
  });

  it("shows one error toast and keeps tasks when adding a task fails", async () => {
    const success = vi.spyOn(toast, "success").mockImplementation(() => "1");
    const error = vi.spyOn(toast, "error").mockImplementation(() => "1");
    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce(json([task]))
      .mockResolvedValueOnce(new Response('err', { status: 500 }));

    const { result } = renderHook(() => useTasks(1));
    await act(async () => {});
    await act(async () => {
      await result.current.addTask("New");
    });

    expect(success).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith("err");
    expect(result.current.tasks).toEqual([task]);
  });
});