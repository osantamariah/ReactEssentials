import { handleResponse } from "../../src/http/http";

describe("handleResponse", () => {
  it("returns json on ok", async () => {
    const res = new Response(JSON.stringify({ a: 1 }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
    const data = await handleResponse<{ a: number }>(res);
    expect(data).toEqual({ a: 1 });
  });

  it("throws on not ok", async () => {
    const res = new Response("bad", { status: 400 });
    await expect(handleResponse(res)).rejects.toThrow("bad");
  });

  it("returns undefined on 204", async () => {
    const res = new Response(null, { status: 204 });
    const data = await handleResponse<void>(res);
    expect(data).toBeUndefined();
  });
});
