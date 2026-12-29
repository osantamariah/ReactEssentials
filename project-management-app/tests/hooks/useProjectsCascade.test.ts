import { renderHook, act } from "@testing-library/react";
import { toast } from "react-toastify";
import { useProjects } from "../../src/hooks/useProjects";

type Project = {
  id: number;
  userId: number;
  title: string;
  description: string;
  dueDate: string;
};

type Task = {
  id: number;
  projectId: number;
  text: string;
  done: boolean;
};

type TaskInput = {
  projectId: number;
  text: string;
  done: boolean;
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const errorResponse = (message: string, status = 500) =>
  new Response(message, { status });

const createServer = (options: {
  failProjectDelete?: boolean;
  failTaskDeleteId?: number;
} = {}) => {
  const projects: Project[] = [
    { id: 1, userId: 1, title: "P1", description: "", dueDate: "" },
    { id: 2, userId: 1, title: "P2", description: "", dueDate: "" },
  ];
  const tasks: Task[] = [
    { id: 1, projectId: 1, text: "T1", done: false },
    { id: 2, projectId: 1, text: "T2", done: true },
    { id: 3, projectId: 2, text: "P2T", done: false },
  ];
  let nextTaskId = 4;

  const fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input), "http://localhost:3001");
    const method = init?.method ?? "GET";

    if (method === "GET" && url.pathname === "/projects") {
      return json(
        projects.filter((p) => String(p.userId) === url.searchParams.get("userId")),
      );
    }

    if (method === "GET" && url.pathname === "/tasks") {
      return json(
        tasks.filter((t) => String(t.projectId) === url.searchParams.get("projectId")),
      );
    }

    if (method === "POST" && url.pathname === "/tasks") {
      const body = JSON.parse(init?.body as string) as TaskInput;
      const created: Task = { ...body, id: nextTaskId++ };
      tasks.push(created);
      return json(created);
    }

    const taskMatch = url.pathname.match(/^\/tasks\/(\d+)$/);
    if (taskMatch && method === "DELETE") {
      const id = Number(taskMatch[1]);
      if (options.failTaskDeleteId === id) return errorResponse("err");
      const index = tasks.findIndex((t) => t.id === id);
      if (index >= 0) tasks.splice(index, 1);
      return new Response(null, { status: 204 });
    }

    const projectMatch = url.pathname.match(/^\/projects\/(\d+)$/);
    if (projectMatch && method === "DELETE") {
      const id = Number(projectMatch[1]);
      if (options.failProjectDelete) return errorResponse("err");
      const index = projects.findIndex((p) => p.id === id);
      if (index >= 0) projects.splice(index, 1);
      return new Response(null, { status: 204 });
    }

    return errorResponse("not found", 404);
  });

  return { fetch, projects, tasks };
};

describe("useProjects cascade deletion", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("deletes the project tasks and project, and keeps other projects", async () => {
    const server = createServer();
    const fetchMock = vi.spyOn(global, "fetch").mockImplementation(server.fetch);
    const success = vi.spyOn(toast, "success").mockImplementation(() => "1");
    const error = vi.spyOn(toast, "error").mockImplementation(() => "1");

    const { result } = renderHook(() => useProjects(1));
    await act(async () => {});

    let deleted = false;
    await act(async () => {
      deleted = await result.current.deleteProjectCascade(1);
    });

    expect(deleted).toBe(true);
    expect(result.current.projects.map((p) => p.id)).toEqual([2]);
    expect(success).toHaveBeenCalledTimes(1);
    expect(success).toHaveBeenCalledWith("Project and associated tasks deleted");
    expect(error).not.toHaveBeenCalled();
    expect(server.tasks.filter((t) => t.projectId === 1)).toHaveLength(0);
    expect(server.tasks.some((t) => t.projectId === 2)).toBe(true);

    const taskDeletes = fetchMock.mock.calls
      .filter(([input, init]) => init?.method === "DELETE" && String(input).includes("/tasks/"))
      .map(([input]) => String(input));
    expect(taskDeletes).toEqual([
      "http://localhost:3001/tasks/1",
      "http://localhost:3001/tasks/2",
    ]);
  });

  it("restores deleted tasks and keeps the project when the project delete fails", async () => {
    const server = createServer({ failProjectDelete: true });
    vi.spyOn(global, "fetch").mockImplementation(server.fetch);
    const success = vi.spyOn(toast, "success").mockImplementation(() => "1");
    const error = vi.spyOn(toast, "error").mockImplementation(() => "1");

    const { result } = renderHook(() => useProjects(1));
    await act(async () => {});

    let deleted = false;
    await act(async () => {
      deleted = await result.current.deleteProjectCascade(1);
    });

    expect(deleted).toBe(false);
    expect(result.current.projects.map((p) => p.id)).toEqual([1, 2]);
    expect(success).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith("err");
    expect(server.tasks.filter((t) => t.projectId === 1)).toHaveLength(2);
    expect(server.tasks.some((t) => t.projectId === 2)).toBe(true);
  });

  it("restores already deleted tasks when a task deletion fails", async () => {
    const server = createServer({ failTaskDeleteId: 2 });
    vi.spyOn(global, "fetch").mockImplementation(server.fetch);
    const success = vi.spyOn(toast, "success").mockImplementation(() => "1");
    const error = vi.spyOn(toast, "error").mockImplementation(() => "1");

    const { result } = renderHook(() => useProjects(1));
    await act(async () => {});

    let deleted = false;
    await act(async () => {
      deleted = await result.current.deleteProjectCascade(1);
    });

    expect(deleted).toBe(false);
    expect(result.current.projects.map((p) => p.id)).toEqual([1, 2]);
    expect(success).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith("err");
    expect(server.tasks.filter((t) => t.projectId === 1)).toHaveLength(2);
  });
});