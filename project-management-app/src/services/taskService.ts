import { handleResponse, BASE_URL } from '../http/http'
import type { Task } from '../models/Task'

export type TaskInput = Omit<Task, 'id'>

export async function getTasks(projectId: number): Promise<Task[]> {
  const response = await fetch(`${BASE_URL}/tasks?projectId=${projectId}`)
  return handleResponse<Task[]>(response)
}

export async function createTask(input: TaskInput): Promise<Task> {
  const response = await fetch(`${BASE_URL}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  return handleResponse<Task>(response)
}

export async function updateTask(id: number, input: Partial<Task>): Promise<Task> {
  const response = await fetch(`${BASE_URL}/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  return handleResponse<Task>(response)
}

export async function deleteTask(id: number): Promise<void> {
  const response = await fetch(`${BASE_URL}/tasks/${id}`, { method: 'DELETE' })
  return handleResponse<void>(response)
}
