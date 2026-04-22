import { useMemo } from 'react'
import { useTodoStore } from '../store/todoStore'

function StatCard({
  title,
  value,
  hint,
  icon,
}: {
  title: string
  value: string
  hint?: string
  icon: string
}) {
  return (
    <div className="group rounded-2xl border border-white/60 bg-gradient-to-br from-white to-slate-50 p-5 shadow-md transition-all duration-300 hover:shadow-lg hover:scale-105 hover:-translate-y-1">
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
        <span className="text-xl">{icon}</span>
        {title}
      </div>
      <div className="mt-2 text-3xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
        {value}
      </div>
      {hint ? <div className="mt-2 text-xs text-slate-500">{hint}</div> : null}
    </div>
  )
}

export function StatsPanel() {
  const todos = useTodoStore((s) => s.todos)
  const clearCompleted = useTodoStore((s) => s.clearCompleted)

  const stats = useMemo(() => {
    const total = todos.length
    const done = todos.filter((t) => t.status === 'done').length
    const todo = total - done
    const rate = total === 0 ? 0 : Math.round((done / total) * 100)
    return { total, done, todo, rate }
  }, [todos])

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <span className="text-xl">📊</span>
          统计面板
        </h2>
        <button
          type="button"
          className="text-sm font-medium text-slate-600 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 transition-all duration-200 hover:scale-105 active:scale-95"
          disabled={stats.done === 0}
          onClick={() => clearCompleted()}
        >
          🧹 清除已完成
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard 
          title="完成率" 
          value={`${stats.rate}%`} 
          hint="已完成 / 总数"
          icon="🎯"
        />
        <StatCard 
          title="待办数量" 
          value={`${stats.todo}`} 
          hint="未完成任务数"
          icon="⏳"
        />
        <StatCard 
          title="已完成" 
          value={`${stats.done}`}
          icon="✅"
        />
        <StatCard 
          title="总任务" 
          value={`${stats.total}`}
          icon="📋"
        />
      </div>
    </div>
  )
}
