import { format, isValid, parseISO } from 'date-fns'
import type { Todo, TodoPriority } from '../types/todo'
import { priorityBadgeClass, priorityLabel } from './todoUi'

type Props = {
  items: Todo[]
  overdueIds: Set<string>
  onEdit: (t: Todo) => void
  onDelete: (id: string) => void
  onToggle: (id: string) => void
  onQuickUpdate: (id: string, patch: Partial<Pick<Todo, 'priority' | 'category'>>) => void
}

function dueText(iso?: string | null) {
  if (!iso) return null
  const d = parseISO(iso)
  if (!isValid(d)) return null
  return format(d, 'yyyy-MM-dd')
}

function PriorityInline({
  value,
  onChange,
}: {
  value: TodoPriority
  onChange: (v: TodoPriority) => void
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as TodoPriority)}
      className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none transition-all duration-200 hover:border-indigo-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 cursor-pointer"
    >
      <option value="high">{priorityLabel('high')}</option>
      <option value="medium">{priorityLabel('medium')}</option>
      <option value="low">{priorityLabel('low')}</option>
    </select>
  )
}

export function TodoList({ items, overdueIds, onEdit, onDelete, onToggle, onQuickUpdate }: Props) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-16 text-center">
        <div className="text-6xl mb-4 animate-bounce">📭</div>
        <p className="text-base font-medium text-slate-600">暂无待办事项</p>
        <p className="mt-2 text-sm text-slate-500">在左侧添加你的第一个任务吧！</p>
      </div>
    )
  }

  return (
    <ul className="divide-y divide-slate-100">
      {items.map((t) => {
        const due = dueText(t.dueDate)
        const overdue = overdueIds.has(t.id)
        const done = t.status === 'done'

        return (
          <li 
            key={t.id} 
            className={`group p-5 transition-all duration-200 hover:bg-gradient-to-r hover:from-indigo-50/50 hover:to-purple-50/50 ${
              done ? 'bg-slate-50/30' : 'bg-white'
            }`}
          >
            <div className="flex items-start gap-4">
              <button
                type="button"
                onClick={() => onToggle(t.id)}
                className={[
                  'mt-1 grid size-6 place-items-center rounded-lg border-2 transition-all duration-200',
                  done
                    ? 'border-emerald-500 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-md shadow-emerald-200 scale-110'
                    : 'border-slate-300 bg-white text-transparent hover:border-indigo-400 hover:shadow-md hover:scale-110',
                ].join(' ')}
                aria-label={done ? '标记为未完成' : '标记为已完成'}
              >
                ✓
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div
                        className={[
                          'truncate text-base font-semibold transition-all duration-200',
                          done ? 'text-slate-400 line-through' : 'text-slate-900',
                        ].join(' ')}
                        title={t.title}
                      >
                        {t.title}
                      </div>

                      <span
                        className={[
                          'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset transition-all duration-200',
                          priorityBadgeClass(t.priority),
                        ].join(' ')}
                      >
                        <span>{t.priority === 'high' ? '🔴' : t.priority === 'medium' ? '🟡' : '🟢'}</span>
                        {priorityLabel(t.priority)}
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200">
                        <span>🏷️</span>
                        {t.category}
                      </span>

                      {due ? (
                        <span
                          className={[
                            'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-all duration-200',
                            overdue && !done
                              ? 'bg-gradient-to-r from-rose-50 to-red-50 text-rose-700 ring-1 ring-inset ring-rose-200 animate-pulse'
                              : 'bg-gradient-to-r from-slate-50 to-gray-50 text-slate-700 ring-1 ring-inset ring-slate-200',
                          ].join(' ')}
                        >
                          <span>📅</span>
                          {due}
                          {overdue && !done ? '（已逾期）' : ''}
                        </span>
                      ) : null}
                    </div>

                    {t.description ? (
                      <div
                        className={[
                          'mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed rounded-lg p-3 transition-all duration-200',
                          done 
                            ? 'bg-slate-100/50 text-slate-400' 
                            : 'bg-gradient-to-br from-slate-50 to-gray-50 text-slate-700 border border-slate-100',
                        ].join(' ')}
                      >
                        {t.description}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <PriorityInline
                      value={t.priority}
                      onChange={(v) => onQuickUpdate(t.id, { priority: v })}
                    />

                    <button
                      type="button"
                      className="h-8 rounded-lg border border-indigo-200 bg-gradient-to-r from-indigo-50 to-purple-50 px-3 text-xs font-medium text-indigo-700 transition-all duration-200 hover:from-indigo-100 hover:to-purple-100 hover:scale-105 active:scale-95"
                      onClick={() => onEdit(t)}
                    >
                      ✏️ 编辑
                    </button>
                    <button
                      type="button"
                      className="h-8 rounded-lg border border-rose-200 bg-gradient-to-r from-rose-50 to-red-50 px-3 text-xs font-medium text-rose-700 transition-all duration-200 hover:from-rose-100 hover:to-red-100 hover:scale-105 active:scale-95"
                      onClick={() => onDelete(t.id)}
                    >
                      🗑️ 删除
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
