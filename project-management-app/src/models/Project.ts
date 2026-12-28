export type Project = {
  id: number
  userId: number
  title: string
  description: string
  dueDate: string
}

export type ProjectInput = Omit<Project, 'id'>
