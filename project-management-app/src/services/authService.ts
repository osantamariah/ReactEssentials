import { handleResponse, BASE_URL } from "../http/http";
import type { User } from "../models/User";

function isUser(value: unknown): value is User {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "username" in value
  );
}

export async function login(username: string, password: string): Promise<User> {
  const response = await fetch(
    `${BASE_URL}/users?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
  );
  const data = await handleResponse<unknown>(response);
  if (!Array.isArray(data)) throw new Error("Invalid response");
  const user = data.find(isUser);
  if (!user) throw new Error("Invalid credentials");
  return user;
}
