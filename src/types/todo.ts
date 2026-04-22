export type TodoPriority = 'low' | 'medium' | 'high'

export type TodoStatus = 'todo' | 'done'

export type Todo = {
  id: string
  title: string
  description?: string
  dueDate?: string | null
  priority: TodoPriority
  category: string
  status: TodoStatus
  createdAt: string
  updatedAt: string
}

export type TodoDraft = Pick<
  Todo,
  'title' | 'description' | 'dueDate' | 'priority' | 'category'
>

