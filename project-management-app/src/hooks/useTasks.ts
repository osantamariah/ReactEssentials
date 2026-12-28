import { useState, useEffect, useCallback } from 'react'
import { toast } from 'react-toastify'
import * as taskService from '../services/taskService'
import type { Task } from '../models/Task'

export const useTasks = (projectId: number | null) => {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = useCallback(async () => {
    if (!projectId) return
    setLoading(true)
    setError(null)
    try {
      const data = await taskService.getTasks(projectId)
      setTasks(data)
    } catch (e) {
      setError((e as Error).message)
      toast.error((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  const addTask = async (text: string) => {
    if (!projectId) return
    try {
      const created = await taskService.createTask({ projectId, text, done: false })
      setTasks((prev) => [...prev, created])
      toast.success('Task added')
    } catch (e) { toast.error((e as Error).message) }
  }

  const updateTask = async (id: number, patch: Partial<Task>) => {
    try {
      const updated = await taskService.updateTask(id, patch)
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (e) { toast.error((e as Error).message) }
  }

  const deleteTask = async (id: number) => {
    try {
      await taskService.deleteTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
      toast.success('Task deleted')
    } catch (e) { toast.error((e as Error).message) }
  }

  return { tasks, loading, error, addTask, updateTask, deleteTask, refetch: fetchTasks }
}