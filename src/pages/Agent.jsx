import React, { useState } from 'react'
import {
  Bot,
  ChevronDown,
  ChevronRight,
  Clock,
  Hash,
  AlertCircle,
  RefreshCw
} from 'lucide-react'
import { usePolling } from '../hooks/usePolling'
import StatusBadge from '../components/StatusBadge'

function TaskItem({ task }) {
  const [expanded, setExpanded] = useState(false)

  const { prompt, status, result, error: taskError, timestamp, sessionId, id } = task

  const formatTime = (ts) => {
    if (!ts) return '--'
    try {
      return new Date(ts).toLocaleString()
    } catch {
      return ts
    }
  }

  const resultText = typeof result === 'string' ? result : (result ? JSON.stringify(result, null, 2) : null)
  const hasExpandable = resultText || taskError

  return (
    <div className="rounded-xl border border-gray-800/60 bg-gray-900/50 p-3 md:p-4 transition-colors active:bg-gray-900/80 hover:border-gray-700/60">
      <div className="flex items-start gap-2 md:gap-3">
        {/* Expand toggle - touch-friendly */}
        <button
          onClick={() => hasExpandable && setExpanded(!expanded)}
          className={`mt-0.5 shrink-0 p-1 -m-1 text-gray-500 transition-colors ${hasExpandable ? 'active:text-gray-200 hover:text-gray-300 cursor-pointer' : 'cursor-default opacity-30'}`}
          disabled={!hasExpandable}
        >
          {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>

        <div className="min-w-0 flex-1">
          {/* Header row */}
          <div className="flex items-start justify-between gap-2 md:gap-3">
            <p className="text-xs md:text-sm font-medium text-gray-200 line-clamp-2">
              {prompt || '(no prompt)'}
            </p>
            <div className="shrink-0">
              <StatusBadge status={status || 'pending'} />
            </div>
          </div>

          {/* Metadata */}
          <div className="mt-1.5 md:mt-2 flex flex-wrap gap-x-3 md:gap-x-4 gap-y-1 text-[10px] md:text-xs text-gray-500">
            {timestamp && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatTime(timestamp)}
              </span>
            )}
            {sessionId && (
              <span className="flex items-center gap-1">
                <Hash className="h-3 w-3" />
                <span className="truncate max-w-[100px] md:max-w-none">Sess: {sessionId.slice(0, 8)}...</span>
              </span>
            )}
            {id && (
              <span className="flex items-center gap-1">
                <Hash className="h-3 w-3" />
                Task: {String(id).slice(0, 8)}
              </span>
            )}
          </div>

          {/* Error display */}
          {taskError && (
            <div className="mt-2 md:mt-3 flex items-start gap-2 rounded-lg border border-red-800/30 bg-red-900/10 px-2.5 md:px-3 py-2">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
              <pre className="overflow-x-auto whitespace-pre-wrap text-[10px] md:text-xs text-red-400">
                {typeof taskError === 'string' ? taskError : JSON.stringify(taskError, null, 2)}
              </pre>
            </div>
          )}

          {/* Collapsible result */}
          {expanded && resultText && (
            <div className="mt-2 md:mt-3 rounded-lg border border-gray-800/40 bg-gray-950/80 p-2.5 md:p-3">
              <pre className="overflow-x-auto whitespace-pre-wrap text-[10px] md:text-xs text-gray-300">
                {resultText}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Agent() {
  const { data, loading, error, refetch } = usePolling('/api/agent/tasks', 5000)

  const tasks = Array.isArray(data) ? data : (data?.tasks || [])

  if (loading && tasks.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-500">Loading agent tasks...</div>
      </div>
    )
  }

  if (error && tasks.length === 0) {
    return (
      <div className="rounded-xl border border-red-800/40 bg-red-900/10 p-4 md:p-6">
        <div className="flex items-center gap-2 text-red-400">
          <AlertCircle className="h-4 w-4" />
          <span className="text-sm">Failed to load tasks: {error}</span>
        </div>
        <p className="text-gray-500 text-xs mt-2">Make sure the API server is running at 127.0.0.1:3100</p>
        <button
          onClick={refetch}
          className="mt-3 flex items-center gap-2 rounded-lg border border-gray-700/50 bg-gray-800/50 px-4 py-2.5 text-sm font-medium text-gray-300 transition-colors active:bg-gray-700/50 hover:bg-gray-700/50 min-h-[44px]"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-500">
        <Bot className="h-10 w-10 mb-3 text-gray-700" />
        <p className="text-sm">No agent tasks found.</p>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-3 md:mb-4 flex items-center justify-between">
        <p className="text-xs md:text-sm text-gray-500">{tasks.length} task{tasks.length !== 1 ? 's' : ''}</p>
        <button
          onClick={refetch}
          className="flex items-center gap-2 rounded-lg border border-gray-700/50 bg-gray-800/50 px-3 py-2 text-xs md:text-sm font-medium text-gray-400 transition-colors active:bg-gray-700/50 hover:bg-gray-700/50 hover:text-gray-200 min-h-[44px]"
        >
          <RefreshCw className="h-4 w-4" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>
      <div className="space-y-2 md:space-y-3">
        {tasks.map((task, i) => (
          <TaskItem key={task.id || i} task={task} />
        ))}
      </div>
    </div>
  )
}
