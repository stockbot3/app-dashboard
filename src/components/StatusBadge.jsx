import React from 'react'

const statusStyles = {
  running: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  stopped: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
  errored: 'bg-red-500/15 text-red-400 border-red-500/30',
  error: 'bg-red-500/15 text-red-400 border-red-500/30',
  idle: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
  pending: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  completed: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  failed: 'bg-red-500/15 text-red-400 border-red-500/30',
  success: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
}

const dotStyles = {
  running: 'bg-emerald-400',
  stopped: 'bg-gray-400',
  errored: 'bg-red-400',
  error: 'bg-red-400',
  idle: 'bg-gray-400',
  pending: 'bg-yellow-400',
  completed: 'bg-emerald-400',
  failed: 'bg-red-400',
  success: 'bg-emerald-400',
}

export default function StatusBadge({ status, size = 'sm' }) {
  const normalizedStatus = (status || 'stopped').toLowerCase()
  const style = statusStyles[normalizedStatus] || statusStyles.stopped
  const dot = dotStyles[normalizedStatus] || dotStyles.stopped

  const sizeClasses = size === 'sm'
    ? 'text-xs px-2 py-0.5'
    : 'text-sm px-3 py-1'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${style} ${sizeClasses}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot} ${normalizedStatus === 'running' ? 'animate-pulse' : ''}`} />
      {normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1)}
    </span>
  )
}
