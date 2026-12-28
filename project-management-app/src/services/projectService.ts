import { handleResponse, BASE_URL } from '../http/http'
import type { Project } from '../models/Project'

export type ProjectInput = Omit<Project, 'id'>

export async function getProjects(userId: number): Promise<Project[]> {
  const response = await fetch(`${BASE_URL}/projects?userId=${userId}`)
  return handleResponse<Project[]>(response)
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const response = await fetch(`${BASE_URL}/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  return handleResponse<Project>(response)
}

export async function updateProject(id: number, input: Partial<Project>): Promise<Project> {
  const response = await fetch(`${BASE_URL}/projects/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  return handleResponse<Project>(response)
}

export async function deleteProject(id: number): Promise<void> {
  const response = await fetch(`${BASE_URL}/projects/${id}`, { method: 'DELETE' })
  return handleResponse<void>(response)
}
