export type SSEMessageType = 'progress' | 'data' | 'error' | 'complete'

export interface SSEMessage {
  type: SSEMessageType
  data: any
  message?: string
}

export interface SSEOptions {
  onMessage: (message: SSEMessage) => void
  onError?: (error: Event) => void
  onOpen?: () => void
  onClose?: () => void
}

export class SSEClient {
  private eventSource: EventSource | null = null
  private url: string
  private options: SSEOptions

  constructor(url: string, options: SSEOptions) {
    this.url = url
    this.options = options
  }

  connect(): void {
    try {
      this.eventSource = new EventSource(this.url)

      this.eventSource.onopen = () => {
        this.options.onOpen?.()
      }

      this.eventSource.onmessage = (event: MessageEvent) => {
        try {
          const message: SSEMessage = JSON.parse(event.data)
          this.options.onMessage(message)
        } catch (error) {
          console.error('Error parsing SSE message:', error)
        }
      }

      this.eventSource.onerror = (error: Event) => {
        this.options.onError?.(error)
        // EventSource will automatically try to reconnect
      }

      // Listen for custom event types
      this.eventSource.addEventListener('progress', (event: MessageEvent) => {
        try {
          const message: SSEMessage = JSON.parse(event.data)
          this.options.onMessage(message)
        } catch (error) {
          console.error('Error parsing SSE progress message:', error)
        }
      })

      this.eventSource.addEventListener('complete', (event: MessageEvent) => {
        try {
          const message: SSEMessage = JSON.parse(event.data)
          this.options.onMessage(message)
          this.close()
        } catch (error) {
          console.error('Error parsing SSE complete message:', error)
        }
      })

      this.eventSource.addEventListener('error', (event: MessageEvent) => {
        try {
          const message: SSEMessage = JSON.parse(event.data)
          this.options.onMessage(message)
          this.close()
        } catch (error) {
          console.error('Error parsing SSE error message:', error)
        }
      })
    } catch (error) {
      console.error('Error creating SSE connection:', error)
      this.options.onError?.(error as Event)
    }
  }

  close(): void {
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
      this.options.onClose?.()
    }
  }

  isConnected(): boolean {
    return this.eventSource !== null && this.eventSource.readyState === EventSource.OPEN
  }
}

export function createSSEConnection(url: string, options: SSEOptions): SSEClient {
  const client = new SSEClient(url, options)
  client.connect()
  return client
}

