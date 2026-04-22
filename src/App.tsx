import { useMemo, useState } from 'react'
import { format, isAfter, isValid, parseISO, startOfDay } from 'date-fns'
import { TodoForm } from './components/TodoForm'
import { TodoList } from './components/TodoList'
import { StatsPanel } from './components/StatsPanel'
import { TodoFilters } from './components/TodoFilters'
import { useTodoStore } from './store/todoStore'
import type { Todo, TodoPriority, TodoStatus } from './types/todo'

export default function App() {
  const todos = useTodoStore((s) => s.todos)
  const updateTodo = useTodoStore((s) => s.updateTodo)
  const deleteTodo = useTodoStore((s) => s.deleteTodo)
  const toggleStatus = useTodoStore((s) => s.toggleStatus)

  const [editing, setEditing] = useState<Todo | null>(null)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<TodoStatus | 'all'>('all')
  const [priority, setPriority] = useState<TodoPriority | 'all'>('all')
  const [category, setCategory] = useState<string>('all')

  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const t of todos) {
      if (t.category.trim()) set.add(t.category.trim())
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'))
  }, [todos])

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    return todos
      .filter((t) => {
        if (status !== 'all' && t.status !== status) return false
        if (priority !== 'all' && t.priority !== priority) return false
        if (category !== 'all' && t.category !== category) return false
        if (!query) return true
        const hay = `${t.title}\n${t.description ?? ''}\n${t.category}`.toLowerCase()
        return hay.includes(query)
      })
      .sort((a, b) => {
        const aDone = a.status === 'done'
        const bDone = b.status === 'done'
        if (aDone !== bDone) return aDone ? 1 : -1

        const aDue = a.dueDate ? parseISO(a.dueDate) : null
        const bDue = b.dueDate ? parseISO(b.dueDate) : null
        const aValid = aDue ? isValid(aDue) : false
        const bValid = bDue ? isValid(bDue) : false
        if (aValid && bValid) {
          if (aDue!.getTime() !== bDue!.getTime()) return aDue!.getTime() - bDue!.getTime()
        } else if (aValid !== bValid) {
          return aValid ? -1 : 1
        }
        return b.updatedAt.localeCompare(a.updatedAt)
      })
  }, [todos, q, status, priority, category])

  const today = startOfDay(new Date())
  const overdueIds = useMemo(() => {
    const set = new Set<string>()
    for (const t of todos) {
      if (t.status === 'done') continue
      if (!t.dueDate) continue
      const d = parseISO(t.dueDate)
      if (!isValid(d)) continue
      if (isAfter(today, startOfDay(d))) set.add(t.id)
    }
    return set
  }, [todos, today])

  return (
    <div className="min-h-dvh bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <header className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent tracking-tight">
              📝 待办事项
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              数据保存在 LocalStorage，刷新页面不会丢失。
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/80 backdrop-blur-sm px-4 py-2 text-xs font-medium text-slate-600 shadow-sm">
            <span className="text-lg">📅</span>
            <span>今天：{format(today, 'yyyy-MM-dd')}</span>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-white/50 bg-white/90 backdrop-blur-md p-5 shadow-lg shadow-indigo-100/50 transition-all duration-300 hover:shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-800">
                  {editing ? '✏️ 编辑待办' : '➕ 新增待办'}
                </h2>
                {editing ? (
                  <button
                    type="button"
                    className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
                    onClick={() => setEditing(null)}
                  >
                    取消编辑
                  </button>
                ) : null}
              </div>
              <TodoForm
                key={editing?.id ?? 'create'}
                mode={editing ? 'edit' : 'create'}
                initial={editing ?? undefined}
                onDone={() => setEditing(null)}
              />
            </div>

            <div className="mt-6 rounded-2xl border border-white/50 bg-white/90 backdrop-blur-md p-5 shadow-lg shadow-purple-100/50 transition-all duration-300 hover:shadow-xl">
              <StatsPanel />
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-white/50 bg-white/90 backdrop-blur-md p-5 shadow-lg shadow-pink-100/50 transition-all duration-300 hover:shadow-xl">
              <TodoFilters
                q={q}
                onQChange={setQ}
                status={status}
                onStatusChange={setStatus}
                priority={priority}
                onPriorityChange={setPriority}
                category={category}
                onCategoryChange={setCategory}
                categories={categories}
                total={todos.length}
                filteredTotal={filtered.length}
              />
            </div>

            <div className="mt-4 rounded-2xl border border-white/50 bg-white/90 backdrop-blur-md shadow-lg shadow-indigo-100/50 transition-all duration-300 hover:shadow-xl overflow-hidden">
              <TodoList
                items={filtered}
                overdueIds={overdueIds}
                onEdit={(t) => setEditing(t)}
                onDelete={(id) => {
                  if (editing?.id === id) setEditing(null)
                  deleteTodo(id)
                }}
                onToggle={(id) => toggleStatus(id)}
                onQuickUpdate={(id, patch) => updateTodo(id, patch)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
