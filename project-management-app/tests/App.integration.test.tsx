import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import "../src/i18n";
import App from "../src/App";

vi.setConfig({ testTimeout: 20000 });

const BASE_URL = "http://localhost:3001";

const cleanupProjects = async () => {
  const projects = (await (
    await fetch(`${BASE_URL}/projects`)
  ).json()) as { id: number; title: string }[];
  const tasks = (await (
    await fetch(`${BASE_URL}/tasks`)
  ).json()) as { id: number; projectId: number; text: string }[];
  for (const task of tasks.filter(
    (t) => t.text === "Bob task" || t.text === "Integration task 2",
  )) {
    await fetch(`${BASE_URL}/tasks/${task.id}`, { method: "DELETE" });
  }
  for (const project of projects.filter(
    (p) =>
      p.title.startsWith("Integration Project") ||
      p.title.startsWith("Temp Delete Project"),
  )) {
    for (const task of tasks.filter((t) => t.projectId === project.id)) {
      await fetch(`${BASE_URL}/tasks/${task.id}`, { method: "DELETE" });
    }
    await fetch(`${BASE_URL}/projects/${project.id}`, { method: "DELETE" });
  }
  for (const project of projects.filter((p) =>
    p.title.startsWith("API Migration"),
  )) {
    await fetch(`${BASE_URL}/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: project.id,
        userId: 2,
        title: "API Migration",
        description: "Move to v2 endpoints",
        dueDate: "2027-02-20",
      }),
    });
  }
};

const describeWithServer =
  process.env.INTEGRATION === "1" ? describe : describe.skip;

describeWithServer("App integration with json-server", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    return cleanupProjects();
  });

  it("creates a project and a task through the real API", async () => {
    const projectTitle = `Integration Project ${Date.now()}`;
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getAllByRole("textbox")[0], "alice");
    await user.type(
      document.querySelector('input[type="password"]') as HTMLInputElement,
      "alice123",
    );
    await user.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() =>
      expect(screen.getByText("Website Redesign")).toBeTruthy(),
    );

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: /create new project/i,
      }),
    );

    const formInputs = screen.getAllByRole("textbox");
    await user.type(formInputs[0], projectTitle);
    await user.type(formInputs[1], "integration description");
    await user.click(screen.getByRole("button", { name: /^save$/i }));

    await waitFor(() =>
      expect(screen.getByText("Project created")).toBeTruthy(),
    );
    expect(screen.getAllByText("Project created")).toHaveLength(1);
    await waitFor(() =>
      expect(
        within(screen.getByRole("complementary")).getByRole("button", {
          name: projectTitle,
        }),
      ).toBeTruthy(),
    );
    await waitFor(() =>
      expect(screen.getByText("No project selected")).toBeTruthy(),
    );
    expect(screen.queryByRole("heading", { name: projectTitle })).toBeNull();

    const projects = (await (await fetch(`${BASE_URL}/projects?userId=1`)).json()) as {
      id: number;
      userId: number;
      title: string;
    }[];
    const created = projects.find((p) => p.title === projectTitle);
    expect(created).toBeTruthy();
    expect(typeof created!.id).toBe("number");
    expect(created!.userId).toBe(1);

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: projectTitle,
      }),
    );
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: projectTitle })).toBeTruthy(),
    );
    await waitFor(() =>
      expect(screen.getByPlaceholderText("Add task")).toBeTruthy(),
    );

    await user.type(screen.getByPlaceholderText("Add task"), "Integration task");
    await user.click(screen.getByRole("button", { name: "Add task" }));

    await waitFor(() => expect(screen.getByText("Task added")).toBeTruthy());
    await waitFor(() =>
      expect(screen.getByText("Integration task")).toBeTruthy(),
    );

    const tasks = (await (
      await fetch(`${BASE_URL}/tasks?projectId=${created!.id}`)
    ).json()) as { text: string }[];
    expect(tasks.some((t) => t.text === "Integration task")).toBe(true);
  });

  it("keeps API Migration selected when adding/deleting a task and editing the project", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getAllByRole("textbox")[0], "bob");
    await user.type(
      document.querySelector('input[type="password"]') as HTMLInputElement,
      "bob123",
    );
    await user.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => expect(screen.getByText("API Migration")).toBeTruthy());

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "API Migration",
      }),
    );

    await waitFor(() =>
      expect(screen.getByPlaceholderText("Add task")).toBeTruthy(),
    );
    expect(screen.queryByText("No project selected")).toBeNull();

    await user.type(screen.getByPlaceholderText("Add task"), "Bob task");
    await user.click(screen.getByRole("button", { name: "Add task" }));

    await waitFor(() => expect(screen.getByText("Task added")).toBeTruthy());
    await waitFor(() => expect(screen.getByText("Bob task")).toBeTruthy());
    expect(screen.queryByText("No project selected")).toBeNull();
    expect(
      screen.getByRole("heading", { name: "API Migration" }),
    ).toBeTruthy();

    const taskItem = screen.getByText("Bob task").closest("li")!;
    await user.click(within(taskItem).getByRole("button", { name: /delete/i }));
    await waitFor(() => expect(screen.queryByText("Bob task")).toBeNull());
    await waitFor(() => expect(screen.getByText("Task deleted")).toBeTruthy());
    expect(screen.queryByText("No project selected")).toBeNull();
    expect(
      screen.getByRole("heading", { name: "API Migration" }),
    ).toBeTruthy();

    const editedTitle = `API Migration Updated ${Date.now()}`;
    await user.click(screen.getByRole("button", { name: /edit/i }));
    const editInputs = screen.getAllByRole("textbox");
    await user.clear(editInputs[0]);
    await user.type(editInputs[0], editedTitle);
    await user.clear(editInputs[1]);
    await user.type(editInputs[1], "Updated description");
    fireEvent.change(
      document.querySelector('input[type="date"]') as HTMLInputElement,
      { target: { value: "2027-05-01" } },
    );
    await user.click(screen.getByRole("button", { name: /^save$/i }));

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: editedTitle })).toBeTruthy(),
    );
    expect(screen.queryByText("No project selected")).toBeNull();
    expect(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: editedTitle,
      }),
    ).toBeTruthy();

    const tasks = (await (
      await fetch(`${BASE_URL}/tasks?projectId=3`)
    ).json()) as { text: string }[];
    expect(tasks.some((t) => t.text === "Bob task")).toBe(false);
    const project = (await (await fetch(`${BASE_URL}/projects/3`)).json()) as {
      title: string;
    };
    expect(project.title).toBe(editedTitle);
  });

  it("shows the empty state and cascades tasks when deleting a project", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getAllByRole("textbox")[0], "alice");
    await user.type(
      document.querySelector('input[type="password"]') as HTMLInputElement,
      "alice123",
    );
    await user.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => expect(screen.getByText("Website Redesign")).toBeTruthy());

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: /create new project/i,
      }),
    );
    const formInputs = screen.getAllByRole("textbox");
    await user.type(formInputs[0], "Temp Delete Project");
    await user.type(formInputs[1], "temporary");
    fireEvent.change(
      document.querySelector('input[type="date"]') as HTMLInputElement,
      { target: { value: "2027-06-01" } },
    );
    await user.click(screen.getByRole("button", { name: /^save$/i }));

    await waitFor(() =>
      expect(
        within(screen.getByRole("complementary")).getByRole("button", {
          name: "Temp Delete Project",
        }),
      ).toBeTruthy(),
    );
    await waitFor(() =>
      expect(screen.getByText("No project selected")).toBeTruthy(),
    );
    expect(screen.queryByRole("heading", { name: "Temp Delete Project" })).toBeNull();

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "Temp Delete Project",
      }),
    );
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Temp Delete Project" })).toBeTruthy(),
    );

    await user.type(screen.getByPlaceholderText("Add task"), "Integration cascade task");
    await user.click(screen.getByRole("button", { name: "Add task" }));
    await waitFor(() =>
      expect(screen.getByText("Integration cascade task")).toBeTruthy(),
    );

    const projects = (await (await fetch(`${BASE_URL}/projects?userId=1`)).json()) as {
      id: number;
      title: string;
    }[];
    const temp = projects.find((p) => p.title === "Temp Delete Project");
    expect(temp).toBeTruthy();

    const edit = screen.getByRole("button", { name: /edit/i });
    const header = edit.closest("header")!;
    await user.click(within(header).getByRole("button", { name: /delete/i }));

    await waitFor(() =>
      expect(screen.getByText("No project selected")).toBeTruthy(),
    );
    expect(screen.queryByRole("heading", { name: "Temp Delete Project" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Website Redesign" })).toBeNull();
    expect(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "Website Redesign",
      }),
    ).toBeTruthy();
    expect(screen.getAllByText("Project and associated tasks deleted")).toHaveLength(1);

    const remainingTasks = (await (
      await fetch(`${BASE_URL}/tasks?projectId=${temp!.id}`)
    ).json()) as { text: string }[];
    expect(remainingTasks.some((t) => t.text === "Integration cascade task")).toBe(false);

    const remainingProjects = (await (
      await fetch(`${BASE_URL}/projects?userId=1`)
    ).json()) as { title: string }[];
    expect(remainingProjects.some((p) => p.title === "Temp Delete Project")).toBe(false);
  });
});