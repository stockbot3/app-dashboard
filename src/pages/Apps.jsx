import React, { useState, useCallback } from 'react'
import {
  Play,
  Square,
  RotateCw,
  ChevronLeft,
  Server,
  Hash,
  Clock,
  Terminal,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Globe
} from 'lucide-react'
import { usePolling } from '../hooks/usePolling'
import StatusBadge from '../components/StatusBadge'
import LogViewer from '../components/LogViewer'

function AppCard({ app, onSelect, onAction }) {
  const { id, name, description, status, runtime, port, pid } = app

  const handleAction = async (e, action) => {
    e.stopPropagation()
    onAction(id, action)
  }

  return (
    <div
      onClick={() => onSelect(app)}
      className="group cursor-pointer rounded-xl border border-gray-800/60 bg-gray-900/50 p-4 md:p-5 transition-all active:bg-gray-900/80 hover:border-gray-700/60 hover:bg-gray-900/80"
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 md:gap-2.5">
            <h3 className="truncate text-sm font-semibold text-white">{name || id}</h3>
            <StatusBadge status={status} />
          </div>
          {description && (
            <p className="mt-1 md:mt-1.5 text-xs text-gray-500 line-clamp-2">{description}</p>
          )}
        </div>
      </div>

      {/* Metadata */}
      <div className="mt-3 md:mt-4 flex flex-wrap gap-x-3 md:gap-x-4 gap-y-1.5 text-xs text-gray-500">
        {runtime && (
          <span className="flex items-center gap-1">
            <Terminal className="h-3 w-3" />
            {runtime}
          </span>
        )}
        {port && (
          <span className="flex items-center gap-1">
            <Server className="h-3 w-3" />
            :{port}
          </span>
        )}
        {pid && (
          <span className="flex items-center gap-1">
            <Hash className="h-3 w-3" />
            PID {pid}
          </span>
        )}
        {app.url && status === 'running' && (
          <a
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors"
          >
            <Globe className="h-3 w-3" />
            {app.domain}
          </a>
        )}
      </div>

      {/* Action Buttons - full width on mobile */}
      <div className="mt-3 md:mt-4 flex gap-2">
        {status === 'running' ? (
          <>
            <button
              onClick={(e) => handleAction(e, 'stop')}
              className="flex flex-1 md:flex-none items-center justify-center gap-1.5 rounded-lg border border-gray-700/50 bg-gray-800/50 px-3 py-2.5 md:py-1.5 text-xs font-medium text-gray-300 transition-colors active:bg-gray-700/50 hover:bg-gray-700/50 hover:text-white min-h-[44px] md:min-h-0"
            >
              <Square className="h-3.5 w-3.5 md:h-3 md:w-3" />
              Stop
            </button>
            <button
              onClick={(e) => handleAction(e, 'restart')}
              className="flex flex-1 md:flex-none items-center justify-center gap-1.5 rounded-lg border border-gray-700/50 bg-gray-800/50 px-3 py-2.5 md:py-1.5 text-xs font-medium text-gray-300 transition-colors active:bg-gray-700/50 hover:bg-gray-700/50 hover:text-white min-h-[44px] md:min-h-0"
            >
              <RotateCw className="h-3.5 w-3.5 md:h-3 md:w-3" />
              Restart
            </button>
          </>
        ) : (
          <button
            onClick={(e) => handleAction(e, 'start')}
            className="flex flex-1 md:flex-none items-center justify-center gap-1.5 rounded-lg border border-emerald-700/40 bg-emerald-900/20 px-3 py-2.5 md:py-1.5 text-xs font-medium text-emerald-400 transition-colors active:bg-emerald-800/30 hover:bg-emerald-800/30 min-h-[44px] md:min-h-0"
          >
            <Play className="h-3.5 w-3.5 md:h-3 md:w-3" />
            Start
          </button>
        )}
      </div>
    </div>
  )
}

function AppDetail({ app, onBack }) {
  return (
    <div className="space-y-4 md:space-y-5 animate-fade-in">
      {/* Back button and header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1 rounded-lg border border-gray-800/60 bg-gray-900/50 px-3 py-2.5 md:py-1.5 text-sm text-gray-400 transition-colors active:bg-gray-800/50 hover:bg-gray-800/50 hover:text-white min-h-[44px] md:min-h-0"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="text-base md:text-lg font-semibold text-white truncate">{app.name || app.id}</h2>
          {app.description && <p className="text-xs text-gray-500 truncate">{app.description}</p>}
        </div>
        <div className="shrink-0">
          <StatusBadge status={app.status} size="md" />
        </div>
      </div>

      {/* URL card when running with a domain */}
      {app.url && app.status === 'running' && (
        <a
          href={app.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-lg border border-blue-800/40 bg-blue-900/10 p-3 md:p-4 transition-colors hover:bg-blue-900/20"
        >
          <Globe className="h-5 w-5 text-blue-400 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-blue-300 truncate">{app.domain}</p>
            <p className="text-xs text-gray-500 truncate">{app.url}</p>
          </div>
          <ExternalLink className="h-4 w-4 text-gray-500 shrink-0" />
        </a>
      )}

      {/* Info cards - 2 cols on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 gap-2 md:gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-gray-800/60 bg-gray-900/50 p-2.5 md:p-3">
          <p className="text-[10px] md:text-xs text-gray-500">Runtime</p>
          <p className="mt-0.5 md:mt-1 text-xs md:text-sm font-medium text-white">{app.runtime || '--'}</p>
        </div>
        <div className="rounded-lg border border-gray-800/60 bg-gray-900/50 p-2.5 md:p-3">
          <p className="text-[10px] md:text-xs text-gray-500">Port</p>
          <p className="mt-0.5 md:mt-1 text-xs md:text-sm font-medium text-white">{app.port || '--'}</p>
        </div>
        <div className="rounded-lg border border-gray-800/60 bg-gray-900/50 p-2.5 md:p-3">
          <p className="text-[10px] md:text-xs text-gray-500">PID</p>
          <p className="mt-0.5 md:mt-1 text-xs md:text-sm font-medium text-white">{app.pid || '--'}</p>
        </div>
        <div className="rounded-lg border border-gray-800/60 bg-gray-900/50 p-2.5 md:p-3">
          <p className="text-[10px] md:text-xs text-gray-500">Status</p>
          <p className="mt-0.5 md:mt-1 text-xs md:text-sm font-medium text-white">{app.status || '--'}</p>
        </div>
      </div>

      {/* Log Viewer - taller on mobile to use available space */}
      <div className="space-y-2">
        <h3 className="flex items-center gap-2 text-xs md:text-sm font-semibold text-gray-300">
          <Terminal className="h-3.5 w-3.5 md:h-4 md:w-4 text-gray-500" />
          Application Logs
        </h3>
        <LogViewer appId={app.id} visible={true} />
      </div>
    </div>
  )
}

export default function Apps() {
  const [selectedApp, setSelectedApp] = useState(null)
  const [actionLoading, setActionLoading] = useState(null)

  const { data, loading, error, refetch } = usePolling('/api/apps', 5000)

  const apps = Array.isArray(data) ? data : (data?.apps || [])

  // Keep selectedApp updated with latest data
  const currentSelectedApp = selectedApp
    ? apps.find(a => a.id === selectedApp.id) || selectedApp
    : null

  const handleAction = useCallback(async (appId, action) => {
    setActionLoading(`${appId}-${action}`)
    try {
      const response = await fetch(`/api/apps/${appId}/${action}`, { method: 'POST' })
      if (!response.ok) {
        const err = await response.text()
        console.error(`Failed to ${action} app ${appId}:`, err)
      }
      // Refetch after action
      setTimeout(refetch, 500)
    } catch (err) {
      console.error(`Error ${action} app ${appId}:`, err)
    } finally {
      setActionLoading(null)
    }
  }, [refetch])

  if (selectedApp) {
    return <AppDetail app={currentSelectedApp || selectedApp} onBack={() => setSelectedApp(null)} />
  }

  if (loading && apps.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-500">Loading apps...</div>
      </div>
    )
  }

  if (error && apps.length === 0) {
    return (
      <div className="rounded-xl border border-red-800/40 bg-red-900/10 p-4 md:p-6">
        <div className="flex items-center gap-2 text-red-400">
          <AlertCircle className="h-4 w-4" />
          <span className="text-sm">Failed to load apps: {error}</span>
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

  if (apps.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-500">
        <Server className="h-10 w-10 mb-3 text-gray-700" />
        <p className="text-sm">No apps registered yet.</p>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-3 md:mb-4 flex items-center justify-between">
        <p className="text-xs md:text-sm text-gray-500">
          {apps.filter(a => a.status === 'running').length} of {apps.length} running
        </p>
        <button
          onClick={refetch}
          className="flex items-center gap-2 rounded-lg border border-gray-700/50 bg-gray-800/50 px-3 py-2 text-xs md:text-sm font-medium text-gray-400 transition-colors active:bg-gray-700/50 hover:bg-gray-700/50 hover:text-gray-200 min-h-[44px]"
        >
          <RefreshCw className="h-4 w-4" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>
      {/* Single column on mobile, 2 on tablet, 3 on desktop */}
      <div className="grid grid-cols-1 gap-3 md:gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {apps.map((app) => (
          <AppCard
            key={app.id}
            app={app}
            onSelect={setSelectedApp}
            onAction={handleAction}
          />
        ))}
      </div>
    </div>
  )
}
