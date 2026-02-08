import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * Reusable polling hook that fetches data at a specified interval.
 * @param {string} url - The API endpoint to poll
 * @param {number} interval - Polling interval in milliseconds (default: 5000)
 * @param {boolean} enabled - Whether polling is active (default: true)
 * @returns {{ data: any, error: string|null, loading: boolean, refetch: () => void }}
 */
export function usePolling(url, interval = 5000, enabled = true) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const intervalRef = useRef(null)
  const mountedRef = useRef(true)

  const fetchData = useCallback(async () => {
    if (!url) return
    try {
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      const json = await response.json()
      if (mountedRef.current) {
        setData(json)
        setError(null)
        setLoading(false)
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err.message)
        setLoading(false)
      }
    }
  }, [url])

  useEffect(() => {
    mountedRef.current = true

    if (!enabled || !url) {
      setLoading(false)
      return
    }

    // Initial fetch
    fetchData()

    // Set up polling
    intervalRef.current = setInterval(fetchData, interval)

    return () => {
      mountedRef.current = false
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [fetchData, interval, enabled, url])

  return { data, error, loading, refetch: fetchData }
}

export default usePolling
