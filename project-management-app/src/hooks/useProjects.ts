import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-toastify";
import * as projectService from "../services/projectService";
import * as taskService from "../services/taskService";
import type { Project, ProjectInput } from "../models/Project";
import type { Task } from "../models/Task";

// Projects hook: fetch/create/update/delete projects for a given user, plus
// cascade deletion of a project and all its associated tasks.
//
// requestIdRef guards against stale responses: if a newer fetch starts while
// an older one is still in flight, the older response is discarded so it
// cannot overwrite newer state.
export const useProjects = (userId: number | null) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const fetchProjects = useCallback(
    async (silent = false) => {
      // No user: clear projects and stop.
      if (!userId) {
        requestIdRef.current += 1;
        setProjects([]);
        setLoading(false);
        setError(null);
        return;
      }

      const requestId = ++requestIdRef.current;
      setLoading(true);
      setError(null);

      try {
        const data = await projectService.getProjects(userId);
        // Discard stale response if a newer request has since been issued.
        if (requestId !== requestIdRef.current) return;
        setProjects(data);
      } catch (e) {
        // Discard stale error too.
        if (requestId !== requestIdRef.current) return;
        const message = (e as Error).message;
        setError(message);
        if (!silent) toast.error(message);
      } finally {
        if (requestId === requestIdRef.current) setLoading(false);
      }
    },
    [userId],
  );

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const addProject = async (p: ProjectInput) => {
    let created: Project;
    try {
      created = await projectService.createProject(p);
    } catch (e) {
      toast.error((e as Error).message);
      throw e;
    }
    // Optimistically add to local list, then refetch in silent mode (no duplicate toast).
    setProjects((prev) =>
      prev.some((project) => project.id === created.id)
        ? prev
        : [...prev, created],
    );
    toast.success("Project created");
    await fetchProjects(true);
    return created;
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
      return true;
    } catch (e) {
      toast.error((e as Error).message);
      return false;
    }
  };

  // Cascade delete: fetch all tasks for the project from the backend, delete
  // each one, then delete the project. Only removes the project locally on
  // full success. On failure, restores already-deleted tasks (rollback) and
  // shows an error toast without touching project selection.
  const deleteProjectCascade = async (projectId: number) => {
    const deletedTasks: Task[] = [];

    try {
      const tasks = await taskService.getTasks(projectId);
      for (const task of tasks) {
        await taskService.deleteTask(task.id);
        deletedTasks.push(task);
      }
      await projectService.deleteProject(projectId);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      toast.success("Project and associated tasks deleted");
      return true;
    } catch (e) {
      // Rollback: restore tasks that were deleted before the failure.
      let restoreError: Error | null = null;
      for (const task of [...deletedTasks].reverse()) {
        try {
          await taskService.createTask({
            projectId: task.projectId,
            text: task.text,
            done: task.done,
          });
        } catch (restoreFailure) {
          restoreError = restoreFailure as Error;
          break;
        }
      }

      toast.error(
        restoreError
          ? `Failed to delete project and restore its tasks: ${restoreError.message}`
          : (e as Error).message,
      );
      return false;
    }
  };

  return {
    projects,
    loading,
    error,
    addProject,
    updateProject,
    deleteProject,
    deleteProjectCascade,
    refetch: fetchProjects,
  };
};
