import { login } from "../../src/services/authService";

describe("authService.login", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns user on success", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify([{ id: 1, username: "alice" }]), {
        status: 200,
      }),
    );
    const user = await login("alice", "alice123");
    expect(user).toEqual({ id: 1, username: "alice" });
  });

  it("throws on invalid credentials", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200 }),
    );
    await expect(login("x", "y")).rejects.toThrow("Invalid credentials");
  });
});
