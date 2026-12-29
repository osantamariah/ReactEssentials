import { useState } from "react";
import { toast } from "react-toastify";
import * as authService from "../services/authService";
import type { User } from "../models/User";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem("user");
    return raw ? (JSON.parse(raw) as User) : null;
  });

  const login = async (username: string, password: string) => {
    try {
      const u = await authService.login(username, password);
      setUser(u);
      localStorage.setItem("user", JSON.stringify(u));
      toast.success("Logged in");
      return true;
    } catch (e) {
      toast.error((e as Error).message);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("lang");
    toast.info("Logged out");
  };

  return { user, login, logout };
};
