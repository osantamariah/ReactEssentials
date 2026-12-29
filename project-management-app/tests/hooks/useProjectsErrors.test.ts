import { renderHook, act } from "@testing-library/react";
import { useProjects } from "../../src/hooks/useProjects";

const project = {
  id: 1,
  userId: 1,
  title: "P1",
  description: "D1",
  dueDate: "2027-01-01",
};

describe("useProjects error paths", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("throws and keeps projects when creation fails", async () => {
    const fetchMock = vi.spyOn(global, "fetch");
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify([project]), { status: 200 }),
      )
      .mockResolvedValueOnce(new Response("err", { status: 500 }));

    const { result } = renderHook(() => useProjects(1));
    await act(async () => {});

    await act(async () => {
      await expect(
        result.current.addProject({
          userId: 1,
          title: "New",
          description: "D",
          dueDate: "2027-02-02",
        }),
      ).rejects.toThrow("err");
    });

    expect(result.current.projects).toEqual([project]);
  });

  it("keeps projects when an update fails", async () => {
    const fetchMock = vi.spyOn(global, "fetch");
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify([project]), { status: 200 }),
      )
      .mockResolvedValueOnce(new Response("err", { status: 500 }));

    const { result } = renderHook(() => useProjects(1));
    await act(async () => {});

    await act(async () => {
      await result.current.updateProject(1, { title: "Updated" });
    });

    expect(result.current.projects).toEqual([project]);
  });

  it("keeps projects when deletion fails", async () => {
    const fetchMock = vi.spyOn(global, "fetch");
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify([project]), { status: 200 }),
      )
      .mockResolvedValueOnce(new Response("err", { status: 500 }));

    const { result } = renderHook(() => useProjects(1));
    await act(async () => {});

    await act(async () => {
      await result.current.deleteProject(1);
    });

    expect(result.current.projects).toEqual([project]);
  });
});