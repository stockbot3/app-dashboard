import { useState } from 'react'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Apps from './pages/Apps'
import Agent from './pages/Agent'
import Security from './pages/Security'

const pages = {
  dashboard: Dashboard,
  apps: Apps,
  agent: Agent,
  security: Security,
}

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')

  const PageComponent = pages[currentPage] || Dashboard

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      <PageComponent />
    </Layout>
  )
}
