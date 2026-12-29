import { handleResponse, BASE_URL } from "../http/http";
import type { User } from "../models/User";

export async function login(username: string, password: string): Promise<User> {
  const response = await fetch(
    `${BASE_URL}/users?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
  );
  const users = await handleResponse<User[]>(response);
  if (users.length === 0) {
    throw new Error("Invalid credentials");
  }
  return users[0];
}
