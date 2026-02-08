import React, { useEffect, useRef } from 'react'
import { usePolling } from '../hooks/usePolling'

export default function LogViewer({ appId, visible = true }) {
  const containerRef = useRef(null)
  const autoScrollRef = useRef(true)

  const { data: logs, loading, error } = usePolling(
    appId ? `/api/logs/${appId}` : null,
    3000,
    visible
  )

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (containerRef.current && autoScrollRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [logs])

  const handleScroll = () => {
    if (!containerRef.current) return
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current
    // If user scrolled up more than 50px from bottom, disable auto-scroll
    autoScrollRef.current = scrollHeight - scrollTop - clientHeight < 50
  }

  const logEntries = Array.isArray(logs) ? logs : (logs?.logs || [])

  const formatTimestamp = (ts) => {
    if (!ts) return ''
    try {
      const d = new Date(ts)
      return d.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    } catch {
      return ''
    }
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="log-viewer h-48 md:h-64 overflow-y-auto rounded-lg border border-gray-800 bg-gray-950 p-2 md:p-3 scrollbar-thin"
    >
      {loading && logEntries.length === 0 && (
        <div className="text-gray-500 text-xs md:text-sm">Loading logs...</div>
      )}
      {error && (
        <div className="text-red-400 text-xs md:text-sm">Error loading logs: {error}</div>
      )}
      {!loading && logEntries.length === 0 && !error && (
        <div className="text-gray-500 text-xs md:text-sm">No logs available.</div>
      )}
      {logEntries.map((entry, i) => {
        const isStderr = entry.stream === 'stderr' || entry.type === 'stderr'
        const text = entry.text || entry.message || entry.data || ''
        const timestamp = entry.timestamp || entry.ts || entry.time

        return (
          <div key={i} className="flex gap-1.5 md:gap-2 leading-relaxed">
            {timestamp && (
              <span className="log-timestamp shrink-0 hidden sm:inline">{formatTimestamp(timestamp)}</span>
            )}
            <span className={isStderr ? 'log-stderr' : 'log-stdout'}>{text}</span>
          </div>
        )
      })}
    </div>
  )
}
