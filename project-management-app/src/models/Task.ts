export type Task = {
  id: number
  projectId: number
  text: string
  done: boolean
}

export type TaskInput = Omit<Task, 'id'>