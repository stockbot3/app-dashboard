import React from 'react'
import {
  Boxes,
  Play,
  ListChecks,
  Bot,
  Clock,
  Cpu,
  HardDrive,
  Server,
  RefreshCw
} from 'lucide-react'
import { usePolling } from '../hooks/usePolling'
import StatusBadge from '../components/StatusBadge'

function StatCard({ icon: Icon, label, value, subtext, color }) {
  const colorMap = {
    blue: 'bg-blue-500/10 text-blue-400',
    green: 'bg-emerald-500/10 text-emerald-400',
    purple: 'bg-purple-500/10 text-purple-400',
    orange: 'bg-orange-500/10 text-orange-400',
  }

  return (
    <div className="rounded-xl border border-gray-800/60 bg-gray-900/50 p-3 md:p-5 transition-colors active:bg-gray-900/80 hover:border-gray-700/60">
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs md:text-sm font-medium text-gray-400">{label}</p>
          <p className="mt-1 md:mt-2 text-xl md:text-2xl font-bold text-white">{value ?? '--'}</p>
          {subtext && <p className="mt-0.5 md:mt-1 text-[10px] md:text-xs text-gray-500">{subtext}</p>}
        </div>
        <div className={`rounded-lg p-2 md:p-2.5 ${colorMap[color] || colorMap.blue}`}>
          <Icon className="h-4 w-4 md:h-5 md:w-5" />
        </div>
      </div>
    </div>
  )
}

function SystemInfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between py-2 md:py-2.5">
      <div className="flex items-center gap-2 md:gap-2.5 text-xs md:text-sm text-gray-400">
        <Icon className="h-3.5 w-3.5 md:h-4 md:w-4 text-gray-500" />
        {label}
      </div>
      <span className="text-xs md:text-sm font-medium text-gray-200">{value ?? '--'}</span>
    </div>
  )
}

function formatUptime(seconds) {
  if (!seconds && seconds !== 0) return '--'
  const s = Math.floor(seconds)
  const days = Math.floor(s / 86400)
  const hours = Math.floor((s % 86400) / 3600)
  const minutes = Math.floor((s % 3600) / 60)
  const secs = s % 60

  if (days > 0) return `${days}d ${hours}h ${minutes}m`
  if (hours > 0) return `${hours}h ${minutes}m ${secs}s`
  if (minutes > 0) return `${minutes}m ${secs}s`
  return `${secs}s`
}

function formatMemory(bytes) {
  if (!bytes && bytes !== 0) return '--'
  const mb = bytes / (1024 * 1024)
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`
  return `${mb.toFixed(0)} MB`
}

export default function Dashboard() {
  const { data: stats, loading, error, refetch } = usePolling('/api/system/stats', 5000)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-800/40 bg-red-900/10 p-4 md:p-6">
        <p className="text-red-400 text-sm">Failed to load system stats: {error}</p>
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

  const system = stats?.system || stats || {}
  const apps = stats?.apps || {}
  const agent = stats?.agent || {}
  const tasks = stats?.tasks || {}

  const totalApps = apps.total ?? apps.totalApps ?? system.totalApps ?? '--'
  const runningApps = apps.running ?? apps.runningApps ?? system.runningApps ?? 0
  const totalTasks = tasks.total ?? tasks.totalTasks ?? agent.totalTasks ?? system.totalTasks ?? 0
  const agentStatus = agent.status ?? system.agentStatus ?? 'idle'

  const uptime = system.uptime ?? system.uptimeSeconds
  const memoryUsage = system.memoryUsage ?? system.memory
  const rss = typeof memoryUsage === 'object' ? memoryUsage?.rss : memoryUsage
  const nodeVersion = system.nodeVersion ?? system.node ?? '--'
  const platform = system.platform ?? '--'

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in">
      {/* Refresh button */}
      <div className="flex items-center justify-end">
        <button
          onClick={refetch}
          className="flex items-center gap-2 rounded-lg border border-gray-700/50 bg-gray-800/50 px-3 py-2 text-xs md:text-sm font-medium text-gray-400 transition-colors active:bg-gray-700/50 hover:bg-gray-700/50 hover:text-gray-200 min-h-[44px]"
        >
          <RefreshCw className="h-4 w-4" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Stats Cards - 2 cols on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatCard
          icon={Boxes}
          label="Total Apps"
          value={totalApps}
          color="blue"
        />
        <StatCard
          icon={Play}
          label="Running"
          value={runningApps}
          subtext={totalApps !== '--' ? `of ${totalApps} total` : undefined}
          color="green"
        />
        <StatCard
          icon={ListChecks}
          label="Tasks"
          value={totalTasks}
          color="purple"
        />
        <StatCard
          icon={Bot}
          label="Agent"
          value={<StatusBadge status={agentStatus} size="md" />}
          color="orange"
        />
      </div>

      {/* System Info */}
      <div className="rounded-xl border border-gray-800/60 bg-gray-900/50 p-3 md:p-5">
        <h2 className="mb-2 md:mb-3 text-xs md:text-sm font-semibold uppercase tracking-wider text-gray-400">
          System Information
        </h2>
        <div className="divide-y divide-gray-800/40">
          <SystemInfoRow icon={Clock} label="Uptime" value={formatUptime(uptime)} />
          <SystemInfoRow icon={HardDrive} label="Memory (RSS)" value={formatMemory(rss)} />
          <SystemInfoRow icon={Server} label="Node Version" value={nodeVersion} />
          <SystemInfoRow icon={Cpu} label="Platform" value={platform} />
        </div>
      </div>
    </div>
  )
}
