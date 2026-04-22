import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Todo, TodoDraft, TodoPriority, TodoStatus } from '../types/todo'

type TodoState = {
  todos: Todo[]
  addTodo: (draft: TodoDraft) => void
  updateTodo: (id: string, patch: Partial<TodoDraft> & Partial<Pick<Todo, 'status'>>) => void
  deleteTodo: (id: string) => void
  toggleStatus: (id: string) => void
  clearCompleted: () => void
}

function newId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function normalizePriority(p: TodoPriority | undefined): TodoPriority {
  return p ?? 'medium'
}

function normalizeStatus(s: TodoStatus | undefined): TodoStatus {
  return s ?? 'todo'
}

function nowIso() {
  return new Date().toISOString()
}

export const useTodoStore = create<TodoState>()(
  persist(
    (set, get) => ({
      todos: [],
      addTodo: (draft) => {
        const at = nowIso()
        const todo: Todo = {
          id: newId(),
          title: draft.title.trim(),
          description: draft.description?.trim() || undefined,
          dueDate: draft.dueDate ?? null,
          priority: normalizePriority(draft.priority),
          category: (draft.category || '未分类').trim() || '未分类',
          status: 'todo',
          createdAt: at,
          updatedAt: at,
        }
        set({ todos: [todo, ...get().todos] })
      },
      updateTodo: (id, patch) => {
        const at = nowIso()
        set({
          todos: get().todos.map((t) => {
            if (t.id !== id) return t
            return {
              ...t,
              ...patch,
              title: patch.title !== undefined ? patch.title.trim() : t.title,
              description:
                patch.description !== undefined
                  ? patch.description?.trim() || undefined
                  : t.description,
              dueDate: patch.dueDate !== undefined ? patch.dueDate : t.dueDate,
              priority:
                patch.priority !== undefined
                  ? normalizePriority(patch.priority)
                  : t.priority,
              category:
                patch.category !== undefined
                  ? (patch.category || '未分类').trim() || '未分类'
                  : t.category,
              status: patch.status !== undefined ? normalizeStatus(patch.status) : t.status,
              updatedAt: at,
            }
          }),
        })
      },
      deleteTodo: (id) => set({ todos: get().todos.filter((t) => t.id !== id) }),
      toggleStatus: (id) => {
        const t = get().todos.find((x) => x.id === id)
        if (!t) return
        get().updateTodo(id, { status: t.status === 'done' ? 'todo' : 'done' })
      },
      clearCompleted: () => set({ todos: get().todos.filter((t) => t.status !== 'done') }),
    }),
    {
      name: 'todo-list-v1',
      version: 1,
    },
  ),
)

