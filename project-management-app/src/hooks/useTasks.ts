import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-toastify";
import * as taskService from "../services/taskService";
import type { Task } from "../models/Task";

// Tasks hook: fetch/add/update/delete tasks for a given project.
//
// requestIdRef guards against stale responses: if a newer fetch starts while
// an older one is still in flight, the older response is discarded so it
// cannot overwrite newer state. When projectId becomes null, tasks are cleared
// (e.g. after project deletion or create).
export const useTasks = (projectId: number | null) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const fetchTasks = useCallback(
    async (silent = false) => {
      // No project: clear tasks and stop.
      if (!projectId) {
        requestIdRef.current += 1;
        setTasks([]);
        setLoading(false);
        setError(null);
        return;
      }

      const requestId = ++requestIdRef.current;
      setLoading(true);
      setError(null);

      try {
        const data = await taskService.getTasks(projectId);
        // Discard stale response if a newer request has since been issued.
        if (requestId !== requestIdRef.current) return;
        setTasks(data);
      } catch (e) {
        // Discard stale error too.
        if (requestId !== requestIdRef.current) return;
        const message = (e as Error).message || "Failed to load tasks";
        setError(message);
        if (!silent) toast.error(message);
      } finally {
        if (requestId === requestIdRef.current) setLoading(false);
      }
    },
    [projectId],
  );

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = async (text: string) => {
    if (!projectId) return;
    try {
      const created = await taskService.createTask({
        projectId,
        text,
        done: false,
      });
      // Optimistically add to local list to avoid duplicates on refetch.
      setTasks((prev) =>
        prev.some((t) => t.id === created.id) ? prev : [...prev, created],
      );
      toast.success("Task added");
      await fetchTasks(true);
    } catch (e) {
      toast.error((e as Error).message || "Failed to add task");
    }
  };

  const updateTask = async (id: number, patch: Partial<Task>) => {
    try {
      const updated = await taskService.updateTask(id, patch);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      toast.success("Task updated");
    } catch (e) {
      toast.error((e as Error).message || "Failed to update task");
    }
  };

  const deleteTask = async (id: number) => {
    try {
      await taskService.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      toast.success("Task deleted");
    } catch (e) {
      toast.error((e as Error).message || "Failed to delete task");
    }
  };

  return {
    tasks,
    loading,
    error,
    addTask,
    updateTask,
    deleteTask,
    refetch: fetchTasks,
  };
};
