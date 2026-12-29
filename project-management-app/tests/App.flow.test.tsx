import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "../src/i18n";
import App from "../src/App";

type Db = {
  users: { id: number; username: string; password: string }[];
  projects: { id: number; userId: number; title: string; description: string; dueDate: string }[];
  tasks: { id: number; projectId: number; text: string; done: boolean }[];
};

const seed: Db = {
  users: [
    { id: 1, username: "alice", password: "alice123" },
    { id: 2, username: "bob", password: "bob123" },
  ],
  projects: [
    {
      id: 1,
      userId: 1,
      title: "Website Redesign",
      description: "Revamp the marketing site",
      dueDate: "2027-03-15",
    },
    {
      id: 2,
      userId: 1,
      title: "Mobile App",
      description: "React Native client",
      dueDate: "2027-06-01",
    },
    {
      id: 3,
      userId: 2,
      title: "API Migration",
      description: "Move to v2 endpoints",
      dueDate: "2027-02-20",
    },
  ],
  tasks: [
    { id: 1, projectId: 1, text: "Design mockups", done: false },
    { id: 2, projectId: 1, text: "Implement homepage", done: false },
    { id: 3, projectId: 2, text: "Set up navigation", done: true },
    { id: 4, projectId: 3, text: "Audit endpoints", done: false },
  ],
};

const nextId = (items: { id: number }[]) =>
  items.reduce((max, item) => Math.max(max, item.id), 0) + 1;

const jsonResponse = (body: unknown, status = 200) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
    json: async () => body,
  }) as unknown as Response;

const errorResponse = (message: string, status = 500) =>
  ({
    ok: false,
    status,
    text: async () => message,
    json: async () => ({ message }),
  }) as unknown as Response;

describe("App flow with mocked json-server", () => {
  let db: Db;
  let failProjectDelete = false;
  let failProjectCreate = false;
  let failTaskDeleteId: number | null = null;
  const originalFetch = global.fetch;

  beforeEach(() => {
    localStorage.clear();
    db = structuredClone(seed);
    failProjectDelete = false;
    failProjectCreate = false;
    failTaskDeleteId = null;
    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input), "http://localhost:3001");
      const method = init?.method ?? "GET";
      const body = init?.body ? JSON.parse(init.body as string) : null;

      if (method === "GET" && url.pathname === "/users") {
        return jsonResponse(
          db.users.filter(
            (u) =>
              u.username === url.searchParams.get("username") &&
              u.password === url.searchParams.get("password"),
          ),
        );
      }

      if (method === "GET" && url.pathname === "/projects") {
        return jsonResponse(
          db.projects.filter(
            (p) => String(p.userId) === url.searchParams.get("userId"),
          ),
        );
      }

      if (method === "POST" && url.pathname === "/projects") {
        if (failProjectCreate) {
          return errorResponse("Failed to create project", 500);
        }
        const created = { ...body, id: nextId(db.projects) };
        db.projects.push(created);
        return jsonResponse(created);
      }

      if (method === "GET" && url.pathname === "/tasks") {
        return jsonResponse(
          db.tasks.filter(
            (t) => String(t.projectId) === url.searchParams.get("projectId"),
          ),
        );
      }

      if (method === "POST" && url.pathname === "/tasks") {
        const created = { ...body, id: nextId(db.tasks) };
        db.tasks.push(created);
        return jsonResponse(created);
      }

      const projectMatch = url.pathname.match(/^\/projects\/(\d+)$/);
      if (projectMatch && method === "PATCH") {
        const id = Number(projectMatch[1]);
        const updated = { ...db.projects.find((p) => p.id === id)!, ...body };
        db.projects = db.projects.map((p) => (p.id === id ? updated : p));
        return jsonResponse(updated);
      }
      if (projectMatch && method === "DELETE") {
        if (failProjectDelete) {
          return errorResponse("Failed to delete project", 500);
        }
        db.projects = db.projects.filter((p) => p.id !== Number(projectMatch[1]));
        return jsonResponse({});
      }

      const taskMatch = url.pathname.match(/^\/tasks\/(\d+)$/);
      if (taskMatch && method === "PATCH") {
        const id = Number(taskMatch[1]);
        const updated = { ...db.tasks.find((t) => t.id === id)!, ...body };
        db.tasks = db.tasks.map((t) => (t.id === id ? updated : t));
        return jsonResponse(updated);
      }
      if (taskMatch && method === "DELETE") {
        if (failTaskDeleteId === Number(taskMatch[1])) {
          return errorResponse("Failed to delete task", 500);
        }
        db.tasks = db.tasks.filter((t) => t.id !== Number(taskMatch[1]));
        return jsonResponse({});
      }

      return jsonResponse({}, 404);
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    global.fetch = originalFetch;
  });

  const login = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(screen.getAllByRole("textbox")[0], "alice");
    await user.type(
      document.querySelector('input[type="password"]') as HTMLInputElement,
      "alice123",
    );
    await user.click(screen.getByRole("button", { name: /login/i }));
    await waitFor(() =>
      expect(screen.getByText("Website Redesign")).toBeTruthy(),
    );
  };

  const toastTexts = () =>
    Array.from(document.querySelectorAll(".Toastify__toast")).map(
      (toast) => toast.textContent?.trim() ?? "",
    );

  const toastCount = (message: string) =>
    toastTexts().filter((text) => text.includes(message)).length;

  it(
    "creates a project, adds and toggles a task, and deletes them",
    async () => {
      const user = userEvent.setup();
      render(<App />);
      await login(user);

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: /create new project/i,
      }),
    );

    const formInputs = screen.getAllByRole("textbox");
    await user.type(formInputs[0], "New Project");
    await user.type(formInputs[1], "New description");
    fireEvent.change(document.querySelector('input[type="date"]') as HTMLInputElement, {
      target: { value: "2027-12-31" },
    });
    await user.click(screen.getByRole("button", { name: /^save$/i }));

    await waitFor(() =>
      expect(
        within(screen.getByRole("complementary")).getByRole("button", {
          name: "New Project",
        }),
      ).toBeTruthy(),
    );

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "New Project",
      }),
    );

    const taskInput = await screen.getByPlaceholderText("Add task");
    await user.type(taskInput, "New task");
    await user.click(screen.getByRole("button", { name: "Add task" }));

    await waitFor(() => expect(screen.getByText("New task")).toBeTruthy());

    await user.click(screen.getByText("New task"));
    expect(screen.getByText("New task").className).toContain("line-through");

    const taskItem = screen.getByText("New task").closest("li")!;
    await user.click(within(taskItem).getByRole("button", { name: /delete/i }));
    await waitFor(() =>
      expect(
        screen.getByText("This project does not have any tasks yet."),
      ).toBeTruthy(),
    );

    await user.click(screen.getByRole("button", { name: /edit/i }));
    const editInputs = screen.getAllByRole("textbox");
    await user.clear(editInputs[0]);
    await user.type(editInputs[0], "Updated Project");
    await user.clear(editInputs[1]);
    await user.type(editInputs[1], "Updated description");
    fireEvent.change(document.querySelector('input[type="date"]') as HTMLInputElement, {
      target: { value: "2028-01-01" },
    });
    await user.click(screen.getByRole("button", { name: /^save$/i }));

    await waitFor(() =>
      expect(
        within(screen.getByRole("complementary")).getByRole("button", {
          name: "Updated Project",
        }),
      ).toBeTruthy(),
    );
    expect(screen.getByRole("heading", { name: "Updated Project" })).toBeTruthy();
    expect(screen.getByText("Updated description")).toBeTruthy();
    expect(screen.getByText("2028-01-01")).toBeTruthy();
  }, 15000);

  it("shows the empty state after deleting a project and cascades its tasks", async () => {
    const user = userEvent.setup();
    render(<App />);
    await login(user);

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "Website Redesign",
      }),
    );
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Website Redesign" })).toBeTruthy(),
    );

    const edit = screen.getByRole("button", { name: /edit/i });
    const header = edit.closest("header")!;
    await user.click(within(header).getByRole("button", { name: /delete/i }));

    await waitFor(() =>
      expect(screen.getByText("No project selected")).toBeTruthy(),
    );
    expect(screen.queryByRole("heading", { name: "Mobile App" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Website Redesign" })).toBeNull();
    expect(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "Mobile App",
      }),
    ).toBeTruthy();
    expect(toastCount("Project and associated tasks deleted")).toBe(1);
    expect(toastCount("Project deleted")).toBe(0);
    expect(db.projects.some((p) => p.id === 1)).toBe(false);
    expect(db.tasks.some((t) => t.projectId === 1)).toBe(false);
  });

  it("shows the empty state when deleting the last project", async () => {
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
      expect(screen.getByRole("heading", { name: "API Migration" })).toBeTruthy(),
    );

    const edit = screen.getByRole("button", { name: /edit/i });
    const header = edit.closest("header")!;
    await user.click(within(header).getByRole("button", { name: /delete/i }));

    await waitFor(() =>
      expect(screen.getByText("No project selected")).toBeTruthy(),
    );
  });

  it("keeps the project selected when deleting it fails", async () => {
    failProjectDelete = true;
    const user = userEvent.setup();
    render(<App />);
    await login(user);

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "Website Redesign",
      }),
    );
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Website Redesign" })).toBeTruthy(),
    );

    const edit = screen.getByRole("button", { name: /edit/i });
    const header = edit.closest("header")!;
    await user.click(within(header).getByRole("button", { name: /delete/i }));

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Website Redesign" })).toBeTruthy(),
    );
    expect(screen.queryByText("No project selected")).toBeNull();
    expect(await screen.findByText("Failed to delete project")).toBeTruthy();
    expect(await screen.findByText("Design mockups")).toBeTruthy();
    expect(await screen.findByText("Implement homepage")).toBeTruthy();
    expect(toastCount("Project and associated tasks deleted")).toBe(0);
    expect(toastCount("Failed to delete project")).toBe(1);
  });

  it("restores tasks when a cascade task deletion fails", async () => {
    failTaskDeleteId = 2;
    const user = userEvent.setup();
    render(<App />);
    await login(user);

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "Website Redesign",
      }),
    );
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Website Redesign" })).toBeTruthy(),
    );

    const edit = screen.getByRole("button", { name: /edit/i });
    const header = edit.closest("header")!;
    await user.click(within(header).getByRole("button", { name: /delete/i }));

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Website Redesign" })).toBeTruthy(),
    );
    expect(await screen.findByText("Design mockups")).toBeTruthy();
    expect(await screen.findByText("Implement homepage")).toBeTruthy();
    expect(screen.queryByText("No project selected")).toBeNull();
    expect(toastCount("Project and associated tasks deleted")).toBe(0);
    expect(toastCount("Failed to delete task")).toBe(1);
  });

  it("keeps the project selected after adding a task to an existing project", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getAllByRole("textbox")[0], "bob");
    await user.type(
      document.querySelector('input[type="password"]') as HTMLInputElement,
      "bob123",
    );
    await user.click(screen.getByRole("button", { name: /login/i }));
    await waitFor(() =>
      expect(screen.getByText("API Migration")).toBeTruthy(),
    );

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "API Migration",
      }),
    );

    const taskInput = screen.getByPlaceholderText("Add task");
    await user.type(taskInput, "Existing project task");
    await user.click(screen.getByRole("button", { name: "Add task" }));

    await waitFor(() => expect(screen.getByText("Task added")).toBeTruthy());
    await waitFor(() =>
      expect(screen.getByText("Existing project task")).toBeTruthy(),
    );

    expect(screen.queryByText("No project selected")).toBeNull();
    expect(
      screen.getByRole("heading", { name: "API Migration" }),
    ).toBeTruthy();
    expect(
      db.tasks.some(
        (t) => t.projectId === 3 && t.text === "Existing project task",
      ),
    ).toBe(true);
  });

  it("keeps an existing project selected across add/delete/toggle/edit actions", async () => {
    const user = userEvent.setup();
    render(<App />);
    await login(user);

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "Website Redesign",
      }),
    );
    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Website Redesign" }),
      ).toBeTruthy(),
    );
    expect(screen.queryByText("No project selected")).toBeNull();

    await user.type(screen.getByPlaceholderText("Add task"), "Existing task");
    await user.click(screen.getByRole("button", { name: "Add task" }));
    await waitFor(() => expect(screen.getByText("Existing task")).toBeTruthy());
    expect(screen.queryByText("No project selected")).toBeNull();

    const taskItem = screen.getByText("Existing task").closest("li")!;
    await user.click(within(taskItem).getByRole("button", { name: /delete/i }));
    await waitFor(() => expect(screen.queryByText("Existing task")).toBeNull());
    expect(screen.queryByText("No project selected")).toBeNull();

    await user.click(screen.getByText("Design mockups"));
    expect(screen.getByText("Design mockups").className).toContain(
      "line-through",
    );
    expect(screen.queryByText("No project selected")).toBeNull();

    await user.click(screen.getByRole("button", { name: /edit/i }));
    const editInputs = screen.getAllByRole("textbox");
    await user.clear(editInputs[0]);
    await user.type(editInputs[0], "Website Redesign Updated");
    await user.clear(editInputs[1]);
    await user.type(editInputs[1], "Updated description");
    fireEvent.change(document.querySelector('input[type="date"]') as HTMLInputElement, {
      target: { value: "2027-04-01" },
    });
    await user.click(screen.getByRole("button", { name: /^save$/i }));

    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Website Redesign Updated" }),
      ).toBeTruthy(),
    );
    expect(screen.queryByText("No project selected")).toBeNull();
    expect(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "Website Redesign Updated",
      }),
    ).toBeTruthy();
  });

  it("cancels the project form and keeps the current project selected", async () => {
    const user = userEvent.setup();
    render(<App />);
    await login(user);

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "Website Redesign",
      }),
    );
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Website Redesign" })).toBeTruthy(),
    );

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: /create new project/i,
      }),
    );
    expect(screen.getByRole("button", { name: /^save$/i })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(screen.queryByRole("button", { name: /^save$/i })).toBeNull();
    expect(screen.getByRole("heading", { name: "Website Redesign" })).toBeTruthy();
    expect(screen.queryByText("No project selected")).toBeNull();
  });

  it("keeps the current project selected when project creation fails", async () => {
    failProjectCreate = true;
    const user = userEvent.setup();
    render(<App />);
    await login(user);

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "Website Redesign",
      }),
    );
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Website Redesign" })).toBeTruthy(),
    );

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: /create new project/i,
      }),
    );
    const formInputs = screen.getAllByRole("textbox");
    await user.type(formInputs[0], "Should Fail");
    await user.type(formInputs[1], "Never created");
    fireEvent.change(document.querySelector('input[type="date"]') as HTMLInputElement, {
      target: { value: "2028-03-01" },
    });
    await user.click(screen.getByRole("button", { name: /^save$/i }));

    expect(await screen.findByText("Failed to create project")).toBeTruthy();
    expect(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "Website Redesign",
      }).className,
    ).toContain("bg-stone-800");
    expect(screen.getByRole("button", { name: /^save$/i })).toBeTruthy();
    expect(toastCount("Project created")).toBe(0);
    expect(db.projects.some((p) => p.title === "Should Fail")).toBe(false);

    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(screen.getByRole("heading", { name: "Website Redesign" })).toBeTruthy();
  });

  it("resets project edit and task input state when switching projects", async () => {
    const user = userEvent.setup();
    render(<App />);
    await login(user);

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "Website Redesign",
      }),
    );
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Website Redesign" })).toBeTruthy(),
    );

    await user.click(screen.getByRole("button", { name: /edit/i }));
    const editTitle = screen.getAllByRole("textbox")[0];
    await user.clear(editTitle);
    await user.type(editTitle, "Draft A");
    await user.type(screen.getByPlaceholderText("Add task"), "typed B");

    await user.click(
      within(screen.getByRole("complementary")).getByRole("button", {
        name: "Mobile App",
      }),
    );
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Mobile App" })).toBeTruthy(),
    );
    expect(screen.queryByDisplayValue("Draft A")).toBeNull();
    expect((screen.getByPlaceholderText("Add task") as HTMLInputElement).value).toBe(
      "",
    );

    await user.click(screen.getByRole("button", { name: /edit/i }));
    expect((screen.getAllByRole("textbox")[0] as HTMLInputElement).value).toBe(
      "Mobile App",
    );
  });

  it("creates a project from the empty state", async () => {
    const user = userEvent.setup();
    render(<App />);
    await login(user);

    const empty = screen.getByText("No project selected").closest("div")!;
    await user.click(
      within(empty).getByRole("button", { name: /create new project/i }),
    );

    const formInputs = screen.getAllByRole("textbox");
    await user.type(formInputs[0], "From Empty State");
    await user.type(formInputs[1], "Created from empty state");
    fireEvent.change(document.querySelector('input[type="date"]') as HTMLInputElement, {
      target: { value: "2028-02-01" },
    });
    await user.click(screen.getByRole("button", { name: /^save$/i }));

    await waitFor(() =>
      expect(
        within(screen.getByRole("complementary")).getByRole("button", {
          name: "From Empty State",
        }),
      ).toBeTruthy(),
    );
    await waitFor(() =>
      expect(screen.getByText("No project selected")).toBeTruthy(),
    );
    expect(screen.queryByRole("heading", { name: "From Empty State" })).toBeNull();
    expect(screen.queryByRole("button", { name: /^save$/i })).toBeNull();
    expect(toastCount("Project created")).toBe(1);
  });

  it("logs out and returns to the login screen", async () => {
    const user = userEvent.setup();
    render(<App />);
    await login(user);

    await user.click(screen.getByRole("button", { name: /logout/i }));

    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: /login/i }),
      ).toBeTruthy(),
    );
    expect(localStorage.getItem("user")).toBeNull();
  });
});