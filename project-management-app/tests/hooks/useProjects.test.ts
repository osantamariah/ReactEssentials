import { renderHook, act } from "@testing-library/react";
import { useProjects } from "../../src/hooks/useProjects";

describe("useProjects", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches projects for user", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify([{ id: 1, userId: 1, title: "P1" }]), {
        status: 200,
      }),
    );
    const { result } = renderHook(() => useProjects(1));
    await act(async () => {});
    expect(result.current.projects).toHaveLength(1);
  });

  it("adds a project and refetches", async () => {
    const fetchMock = vi.spyOn(global, "fetch");
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200 })) // initial
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 2, userId: 1, title: "New" }), {
          status: 200,
        }),
      ) // create
      .mockResolvedValueOnce(
        new Response(JSON.stringify([{ id: 2, userId: 1, title: "New" }]), {
          status: 200,
        }),
      ); // refetch
    const { result } = renderHook(() => useProjects(1));
    await act(async () => {});
    await act(async () => {
      await result.current.addProject({
        userId: 1,
        title: "New",
        description: "",
        dueDate: "",
      });
    });
    expect(result.current.projects).toHaveLength(1);
    expect(result.current.projects[0].title).toBe("New");
  });
});
