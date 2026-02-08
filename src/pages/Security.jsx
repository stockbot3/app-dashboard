import React from 'react'
import {
  Shield,
  Clock,
  Hash,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Timer,
  Lock,
  RefreshCw
} from 'lucide-react'
import { usePolling } from '../hooks/usePolling'

const eventIcons = {
  out_of_scope_path: { icon: AlertTriangle, label: 'Out of Scope', color: 'text-red-400' },
  approval_granted: { icon: CheckCircle, label: 'Approved', color: 'text-emerald-400' },
  approval_denied: { icon: XCircle, label: 'Denied', color: 'text-red-400' },
  approval_timeout: { icon: Timer, label: 'Timeout', color: 'text-yellow-400' },
  approval_requested: { icon: Lock, label: 'Requested', color: 'text-blue-400' },
}

function SecurityEvent({ event }) {
  const {
    type,
    eventType,
    name,
    eventName,
    detail,
    details,
    action,
    actionTaken,
    timestamp,
    taskId,
  } = event

  const evtType = type || eventType || 'unknown'
  const evtName = name || eventName || evtType
  const evtDetail = detail || details || ''
  const evtAction = action || actionTaken || ''

  const iconConfig = eventIcons[evtType] || { icon: Shield, label: evtType, color: 'text-gray-400' }
  const Icon = iconConfig.icon

  const formatTime = (ts) => {
    if (!ts) return '--'
    try {
      return new Date(ts).toLocaleString()
    } catch {
      return ts
    }
  }

  return (
    <div className="flex items-start gap-3 md:gap-4 rounded-xl border border-gray-800/60 bg-gray-900/50 p-3 md:p-4 transition-colors active:bg-gray-900/80 hover:border-gray-700/60">
      {/* Icon */}
      <div className={`mt-0.5 shrink-0 ${iconConfig.color}`}>
        <Icon className="h-4 w-4 md:h-5 md:w-5" />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2 md:gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs md:text-sm font-medium text-gray-200">{evtName}</p>
            {evtDetail && (
              <p className="mt-0.5 md:mt-1 text-[10px] md:text-xs text-gray-500 break-all truncate md:break-all md:whitespace-normal">
                {typeof evtDetail === 'string' ? evtDetail : JSON.stringify(evtDetail)}
              </p>
            )}
          </div>
          {evtAction && (
            <span className="shrink-0 rounded-md border border-gray-700/40 bg-gray-800/40 px-1.5 md:px-2 py-0.5 text-[10px] md:text-xs font-medium text-gray-400">
              {evtAction}
            </span>
          )}
        </div>

        {/* Metadata */}
        <div className="mt-1.5 md:mt-2 flex flex-wrap gap-x-3 md:gap-x-4 gap-y-1 text-[10px] md:text-xs text-gray-500">
          {timestamp && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatTime(timestamp)}
            </span>
          )}
          {taskId && (
            <span className="flex items-center gap-1">
              <Hash className="h-3 w-3" />
              Task: {String(taskId).slice(0, 8)}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Shield className="h-3 w-3" />
            {iconConfig.label}
          </span>
        </div>
      </div>
    </div>
  )
}

export default function Security() {
  const { data, loading, error, refetch } = usePolling('/api/system/security-log', 5000)

  const events = Array.isArray(data) ? data : (data?.events || data?.log || [])

  if (loading && events.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-500">Loading security events...</div>
      </div>
    )
  }

  if (error && events.length === 0) {
    return (
      <div className="rounded-xl border border-red-800/40 bg-red-900/10 p-4 md:p-6">
        <div className="flex items-center gap-2 text-red-400">
          <AlertCircle className="h-4 w-4" />
          <span className="text-sm">Failed to load security log: {error}</span>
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

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-500">
        <Shield className="h-10 w-10 mb-3 text-gray-700" />
        <p className="text-sm">No security events recorded.</p>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-3 md:mb-4 flex items-center justify-between">
        <p className="text-xs md:text-sm text-gray-500">{events.length} event{events.length !== 1 ? 's' : ''}</p>
        <button
          onClick={refetch}
          className="flex items-center gap-2 rounded-lg border border-gray-700/50 bg-gray-800/50 px-3 py-2 text-xs md:text-sm font-medium text-gray-400 transition-colors active:bg-gray-700/50 hover:bg-gray-700/50 hover:text-gray-200 min-h-[44px]"
        >
          <RefreshCw className="h-4 w-4" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>
      <div className="space-y-2 md:space-y-3">
        {events.map((event, i) => (
          <SecurityEvent key={event.id || i} event={event} />
        ))}
      </div>
    </div>
  )
}
