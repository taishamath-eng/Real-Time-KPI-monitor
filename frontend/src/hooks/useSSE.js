import { useState, useEffect, useRef, useCallback } from 'react'

// In dev: VITE_API_URL is empty → Vite proxy forwards /stream to localhost:8000
// In prod: VITE_API_URL is the Railway backend URL e.g. https://xyz.railway.app
const API_BASE = import.meta.env.VITE_API_URL || ''

export function useSSE(path) {
  const url = `${API_BASE}${path}`
  const [data, setData]           = useState(null)
  const [status, setStatus]       = useState('connecting') // connecting | live | paused | error
  const [isPaused, setIsPaused]   = useState(false)
  const latestRef                 = useRef(null)
  const esRef                     = useRef(null)
  const isPausedRef               = useRef(false)

  // Keep ref in sync with state so the event handler closure doesn't go stale
  isPausedRef.current = isPaused

  useEffect(() => {
    function connect() {
      if (esRef.current) {
        esRef.current.close()
      }

      const es = new EventSource(`${API_BASE}${path}`)
      esRef.current = es

      es.onopen = () => {
        setStatus(isPausedRef.current ? 'paused' : 'live')
      }

      es.onmessage = (e) => {
        try {
          const parsed = JSON.parse(e.data)
          latestRef.current = parsed
          if (!isPausedRef.current) {
            setData(parsed)
            setStatus('live')
          }
        } catch {
          // ignore malformed frames
        }
      }

      es.onerror = () => {
        setStatus('error')
        es.close()
        // Reconnect after 3 s
        setTimeout(connect, 3000)
      }
    }

    connect()

    return () => {
      if (esRef.current) {
        esRef.current.close()
      }
    }
  }, [url])

  const pause = useCallback(() => {
    setIsPaused(true)
    setStatus('paused')
  }, [])

  const resume = useCallback(() => {
    setIsPaused(false)
    // Immediately apply the latest received frame
    if (latestRef.current) {
      setData(latestRef.current)
    }
    setStatus('live')
  }, [])

  return { data, status, isPaused, pause, resume }
}
