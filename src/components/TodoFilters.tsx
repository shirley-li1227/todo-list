import type { TodoPriority, TodoStatus } from '../types/todo'
import { priorityLabel } from './todoUi'

type Props = {
  q: string
  onQChange: (v: string) => void
  status: TodoStatus | 'all'
  onStatusChange: (v: TodoStatus | 'all') => void
  priority: TodoPriority | 'all'
  onPriorityChange: (v: TodoPriority | 'all') => void
  category: string
  onCategoryChange: (v: string) => void
  categories: string[]
  total: number
  filteredTotal: number
}

export function TodoFilters({
  q,
  onQChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  category,
  onCategoryChange,
  categories,
  total,
  filteredTotal,
}: Props) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <span className="text-xl">📋</span>
            任务列表
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-indigo-100 to-purple-100 px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm">
            <span>🔍</span>
            {filteredTotal}/{total}
          </span>
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-1">
          <span>💡</span>
          支持搜索 + 分类/优先级/状态筛选
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div>
          <div className="relative">
            <input
              value={q}
              onChange={(e) => onQChange(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-4 text-sm outline-none transition-all duration-200 bg-gradient-to-r from-white to-slate-50/50 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 hover:border-slate-300"
              placeholder="🔍 搜索标题/描述/分类…"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              🔎
            </div>
          </div>
        </div>

        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="h-11 rounded-xl border border-slate-200 bg-gradient-to-r from-white to-slate-50/50 px-4 text-sm outline-none transition-all duration-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 hover:border-slate-300 cursor-pointer"
        >
          <option value="all">🏷️ 全部分类</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={priority}
          onChange={(e) => onPriorityChange(e.target.value as TodoPriority | 'all')}
          className="h-11 rounded-xl border border-slate-200 bg-gradient-to-r from-white to-slate-50/50 px-4 text-sm outline-none transition-all duration-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 hover:border-slate-300 cursor-pointer"
        >
          <option value="all">⚡ 全部优先级</option>
          <option value="high">🔴 {priorityLabel('high')}</option>
          <option value="medium">🟡 {priorityLabel('medium')}</option>
          <option value="low">🟢 {priorityLabel('low')}</option>
        </select>

        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value as TodoStatus | 'all')}
          className="h-11 rounded-xl border border-slate-200 bg-gradient-to-r from-white to-slate-50/50 px-4 text-sm outline-none transition-all duration-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 hover:border-slate-300 cursor-pointer"
        >
          <option value="all">✓ 全部状态</option>
          <option value="todo">⏳ 待办</option>
          <option value="done">✅ 已完成</option>
        </select>
      </div>
    </div>
  )
}
