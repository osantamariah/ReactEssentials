import { renderHook, act } from "@testing-library/react";
import { useTasks } from "../../src/hooks/useTasks";

type Deferred<T> = {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: unknown) => void;
};

const deferred = <T,>(): Deferred<T> => {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

const response = (body: unknown) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });

describe("useTasks stale responses and null projects", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("ignores a late response from the previous project", async () => {
    const first = deferred<Response>();
    const second = deferred<Response>();

    vi.spyOn(global, "fetch").mockImplementation((input) => {
      const url = new URL(String(input), "http://localhost:3001");
      if (url.pathname === "/tasks" && url.searchParams.get("projectId") === "1") {
        return first.promise;
      }
      if (url.pathname === "/tasks" && url.searchParams.get("projectId") === "2") {
        return second.promise;
      }
      return Promise.resolve(response([]));
    });

    const { result, rerender } = renderHook(
      ({ projectId }: { projectId: number | null }) => useTasks(projectId),
      { initialProps: { projectId: 1 as number | null } },
    );

    rerender({ projectId: 2 });

    await act(async () => {
      second.resolve(
        response([{ id: 2, projectId: 2, text: "NEW", done: false }]),
      );
    });
    await act(async () => {
      first.resolve(
        response([{ id: 1, projectId: 1, text: "STALE", done: false }]),
      );
    });

    expect(result.current.tasks).toEqual([
      { id: 2, projectId: 2, text: "NEW", done: false },
    ]);
  });

  it("clears tasks when the project becomes null and ignores a late response", async () => {
    const first = deferred<Response>();

    vi.spyOn(global, "fetch").mockImplementation((input) => {
      const url = new URL(String(input), "http://localhost:3001");
      if (url.pathname === "/tasks" && url.searchParams.get("projectId") === "1") {
        return first.promise;
      }
      return Promise.resolve(response([]));
    });

    const { result, rerender } = renderHook(
      ({ projectId }: { projectId: number | null }) => useTasks(projectId),
      { initialProps: { projectId: 1 as number | null } },
    );

    rerender({ projectId: null });
    await act(async () => {});

    expect(result.current.tasks).toEqual([]);

    await act(async () => {
      first.resolve(
        response([{ id: 1, projectId: 1, text: "LATE", done: false }]),
      );
    });

    expect(result.current.tasks).toEqual([]);
  });
});