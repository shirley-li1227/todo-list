import type { TodoPriority, TodoStatus } from '../types/todo'

export function priorityLabel(p: TodoPriority) {
  if (p === 'high') return '高'
  if (p === 'medium') return '中'
  return '低'
}

export function priorityBadgeClass(p: TodoPriority) {
  if (p === 'high') return 'bg-gradient-to-r from-rose-50 to-red-50 text-rose-700 ring-rose-200'
  if (p === 'medium') return 'bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-700 ring-amber-200'
  return 'bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-700 ring-emerald-200'
}

export function statusLabel(s: TodoStatus) {
  return s === 'done' ? '已完成' : '待办'
}
