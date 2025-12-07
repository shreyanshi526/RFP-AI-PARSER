import { useEffect, useRef, useState } from 'react'
import { createSSEConnection, SSEClient, SSEMessage } from '@/api/sse'

interface UseSSEOptions {
  url: string
  enabled?: boolean
  onMessage?: (message: SSEMessage) => void
  onError?: (error: Event) => void
  onOpen?: () => void
  onClose?: () => void
}

export function useSSE({
  url,
  enabled = true,
  onMessage,
  onError,
  onOpen,
  onClose,
}: UseSSEOptions) {
  const [isConnected, setIsConnected] = useState(false)
  const [lastMessage, setLastMessage] = useState<SSEMessage | null>(null)
  const clientRef = useRef<SSEClient | null>(null)

  useEffect(() => {
    if (!enabled || !url) return

    const client = createSSEConnection(url, {
      onMessage: (message) => {
        setLastMessage(message)
        onMessage?.(message)
      },
      onError: (error) => {
        setIsConnected(false)
        onError?.(error)
      },
      onOpen: () => {
        setIsConnected(true)
        onOpen?.()
      },
      onClose: () => {
        setIsConnected(false)
        onClose?.()
      },
    })

    clientRef.current = client

    return () => {
      client.close()
      clientRef.current = null
    }
  }, [url, enabled, onMessage, onError, onOpen, onClose])

  const close = () => {
    if (clientRef.current) {
      clientRef.current.close()
      clientRef.current = null
    }
  }

  return {
    isConnected,
    lastMessage,
    close,
  }
}

