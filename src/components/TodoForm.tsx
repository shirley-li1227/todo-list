import { useMemo, useState } from 'react'
import { isValid, parseISO } from 'date-fns'
import { useTodoStore } from '../store/todoStore'
import type { Todo, TodoDraft, TodoPriority } from '../types/todo'
import { priorityLabel } from './todoUi'

type Props = {
  mode: 'create' | 'edit'
  initial?: Todo
  onDone?: () => void
}

const priorityOptions: TodoPriority[] = ['high', 'medium', 'low']

function toDateInputValue(iso?: string | null) {
  if (!iso) return ''
  const d = parseISO(iso)
  if (!isValid(d)) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function fromDateInputValue(value: string): string | null {
  const v = value.trim()
  if (!v) return null
  const d = parseISO(v)
  if (!isValid(d)) return null
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).toISOString()
}

export function TodoForm({ mode, initial, onDone }: Props) {
  const addTodo = useTodoStore((s) => s.addTodo)
  const updateTodo = useTodoStore((s) => s.updateTodo)

  const defaults = useMemo<TodoDraft>(
    () => ({
      title: '',
      description: '',
      dueDate: null,
      priority: 'medium',
      category: '未分类',
    }),
    [],
  )

  const initialDraft = useMemo(() => {
    if (mode === 'edit' && initial) {
      return {
        title: initial.title,
        description: initial.description ?? '',
        dueDate: toDateInputValue(initial.dueDate),
        priority: initial.priority,
        category: initial.category,
      }
    }
    return {
      title: defaults.title,
      description: defaults.description ?? '',
      dueDate: toDateInputValue(defaults.dueDate),
      priority: defaults.priority,
      category: defaults.category,
    }
  }, [mode, initial, defaults])

  const [title, setTitle] = useState(initialDraft.title)
  const [description, setDescription] = useState(initialDraft.description)
  const [dueDate, setDueDate] = useState<string>(initialDraft.dueDate)
  const [priority, setPriority] = useState<TodoPriority>(initialDraft.priority)
  const [category, setCategory] = useState(initialDraft.category)
  const [error, setError] = useState<string>('')

  function resetToDefaults() {
    setTitle(defaults.title)
    setDescription(defaults.description ?? '')
    setDueDate(toDateInputValue(defaults.dueDate))
    setPriority(defaults.priority)
    setCategory(defaults.category)
    setError('')
  }

  function submit() {
    const t = title.trim()
    if (!t) {
      setError('标题不能为空')
      return
    }
    const draft: TodoDraft = {
      title: t,
      description: description.trim() ? description.trim() : undefined,
      dueDate: fromDateInputValue(dueDate),
      priority,
      category: category.trim() || '未分类',
    }

    if (mode === 'create') {
      addTodo(draft)
      resetToDefaults()
      return
    }

    if (initial) {
      updateTodo(initial.id, draft)
      onDone?.()
    }
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
          <span className="text-lg">📌</span>
          标题
        </label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-11 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all duration-200 bg-gradient-to-r from-white to-slate-50/50 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 hover:border-slate-300"
          placeholder="例如：本周五前完成周报"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
          <span className="text-lg">📝</span>
          描述
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="min-h-28 resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all duration-200 bg-gradient-to-br from-white to-slate-50/50 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 hover:border-slate-300"
          placeholder="补充一些细节（可选）"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <span className="text-base">📅</span>
            截止日期
          </label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="h-11 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all duration-200 bg-gradient-to-r from-white to-slate-50/50 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 hover:border-slate-300 cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <span className="text-base">⚡</span>
            优先级
          </label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TodoPriority)}
            className="h-11 rounded-xl border border-slate-200 bg-gradient-to-r from-white to-slate-50/50 px-4 text-sm outline-none transition-all duration-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 hover:border-slate-300 cursor-pointer"
          >
            {priorityOptions.map((p) => (
              <option key={p} value={p}>
                {priorityLabel(p)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <span className="text-base">🏷️</span>
            分类
          </label>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-11 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all duration-200 bg-gradient-to-r from-white to-slate-50/50 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 hover:border-slate-300"
            placeholder="例如：工作 / 学习 / 生活"
          />
        </div>
      </div>

      {error ? (
        <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-600 animate-pulse">
          <span className="text-lg">⚠️</span>
          {error}
        </div>
      ) : null}

      <div className="mt-2 flex items-center gap-3">
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition-all duration-200 hover:shadow-lg hover:shadow-indigo-300 hover:scale-105 active:scale-95"
        >
          {mode === 'create' ? '✨ 添加任务' : '💾 保存修改'}
        </button>
        {mode === 'create' ? (
          <button
            type="button"
            className="inline-flex h-11 items-center justify-center rounded-xl border-2 border-slate-200 bg-white px-6 text-sm font-medium text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:scale-105 active:scale-95"
            onClick={() => resetToDefaults()}
          >
            🔄 重置
          </button>
        ) : null}
      </div>
    </form>
  )
}
