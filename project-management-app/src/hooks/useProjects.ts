import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import * as projectService from "../services/projectService";
import type { Project, ProjectInput } from "../models/Project";

export const useProjects = (userId: number | null) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await projectService.getProjects(userId);
      setProjects(data);
    } catch (e) {
      setError((e as Error).message);
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const addProject = async (p: ProjectInput) => {
    try {
      const created = await projectService.createProject(p);
      setProjects((prev) => [...prev, created]);
      toast.success("Project created");
      return created;
    } catch (e) {
      toast.error((e as Error).message);
      throw e;
    }
  };

  const updateProject = async (id: number, patch: Partial<Project>) => {
    try {
      const updated = await projectService.updateProject(id, patch);
      setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
      toast.success("Project updated");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const deleteProject = async (id: number) => {
    try {
      await projectService.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      toast.success("Project deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return {
    projects,
    loading,
    error,
    addProject,
    updateProject,
    deleteProject,
    refetch: fetchProjects,
  };
};
