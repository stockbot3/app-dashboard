import React from 'react'
import {
  LayoutDashboard,
  Boxes,
  Bot,
  Shield,
  Terminal
} from 'lucide-react'

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'apps', label: 'Apps', icon: Boxes },
  { id: 'agent', label: 'Agent', icon: Bot },
  { id: 'security', label: 'Security', icon: Shield },
]

export default function Layout({ currentPage, onNavigate, children }) {
  const currentLabel = navItems.find(n => n.id === currentPage)?.label || 'Dashboard'

  return (
    <div className="flex h-screen overflow-hidden bg-gray-950">
      {/* Desktop Sidebar - hidden on mobile */}
      <aside className="hidden md:flex w-60 flex-col border-r border-gray-800/60 bg-gray-950">
        {/* Logo / Brand */}
        <div className="flex h-14 items-center gap-2.5 border-b border-gray-800/60 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
            <Terminal className="h-4 w-4 text-white" />
          </div>
          <span className="text-base font-semibold tracking-tight text-white">ClaudeApps</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const isActive = currentPage === item.id
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-600/15 text-brand-400'
                    : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-gray-800/60 px-5 py-3">
          <p className="text-xs text-gray-600">ClaudeApps v1.0</p>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header - compact on mobile, full on desktop */}
        <header className="flex h-12 md:h-14 items-center justify-between border-b border-gray-800/60 px-4 md:px-6 pt-safe">
          {/* Mobile: show logo + title */}
          <div className="flex items-center gap-2.5">
            <div className="flex md:hidden h-7 w-7 items-center justify-center rounded-lg bg-brand-600">
              <Terminal className="h-3.5 w-3.5 text-white" />
            </div>
            <h1 className="text-base md:text-lg font-semibold text-white">
              {currentLabel}
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <span className="text-xs text-gray-500">
              API: <span className="text-gray-400">127.0.0.1:3100</span>
            </span>
          </div>
        </header>

        {/* Page content - extra bottom padding on mobile for the tab bar */}
        <main className="flex-1 overflow-y-auto scrollbar-thin p-4 md:p-6 pb-20 md:pb-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar - visible only on mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-gray-800/60 bg-gray-950/95 backdrop-blur-lg pb-safe">
        <div className="flex items-center justify-around h-14">
          {navItems.map((item) => {
            const isActive = currentPage === item.id
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-w-[64px] h-full px-2 transition-colors active:bg-gray-800/50 ${
                  isActive
                    ? 'text-blue-400'
                    : 'text-gray-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium leading-tight">{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
