import { useState, useCallback } from 'react'
import { API_ENDPOINTS } from '@/api/endpoints'
import { RFP } from '@/types/api.types'
import { useToast } from '@/components/common/Toaster'
import { useNavigate } from 'react-router-dom'

export function useRFPCreation() {
  const [isCreating, setIsCreating] = useState(false)
  const [progress, setProgress] = useState<string>('')
  const [previewData, setPreviewData] = useState<Partial<RFP> | null>(null)
  const [createdRFP, setCreatedRFP] = useState<RFP | null>(null)
  const { toast, error: toastError } = useToast()
  const navigate = useNavigate()


  const createRFP = useCallback(async (input: string) => {
    if (!input.trim()) {
      toastError('Please enter a description for your RFP')
      return
    }

    setIsCreating(true)
    setProgress('')
    setPreviewData(null)
    setCreatedRFP(null)

    const apiUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${API_ENDPOINTS.RFPS.CREATE_STREAM}`

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ naturalLanguageInput: input }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) {
        throw new Error('Response body is not readable')
      }

      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()

        if (done) {
          break
        }

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const jsonStr = line.slice(6) // Remove 'data: ' prefix
              const message = JSON.parse(jsonStr)

              switch (message.type) {
                case 'progress':
                  setProgress(message.message || 'Processing...')
                  if (message.data) {
                    setPreviewData(message.data)
                  }
                  break

                case 'complete':
                  setCreatedRFP(message.data)
                  setProgress('RFP created successfully!')
                  toast('RFP created successfully!')
                  setIsCreating(false)
                  // Navigate to the new RFP detail page
                  if (message.data?._id) {
                    setTimeout(() => {
                      navigate(`/rfps/${message.data._id}`)
                    }, 1000)
                  }
                  break

                case 'error':
                  toastError(message.message || 'Failed to create RFP')
                  setIsCreating(false)
                  reader.cancel()
                  return
              }
            } catch (err) {
              console.error('Error parsing SSE message:', err)
            }
          }
        }
      }

      // Process any remaining buffer
      if (buffer.trim()) {
        if (buffer.startsWith('data: ')) {
          try {
            const jsonStr = buffer.slice(6)
            const message = JSON.parse(jsonStr)
            if (message.type === 'complete') {
              setCreatedRFP(message.data)
              setProgress('RFP created successfully!')
              toast('RFP created successfully!')
              setIsCreating(false)
              if (message.data?._id) {
                setTimeout(() => {
                  navigate(`/rfps/${message.data._id}`)
                }, 1000)
              }
            }
          } catch (err) {
            console.error('Error parsing final SSE message:', err)
          }
        }
      }
    } catch (error: any) {
      console.error('Error creating RFP:', error)
      toastError(error.message || 'Failed to create RFP. Please try again.')
      setIsCreating(false)
    }
  }, [toast, toastError, navigate])

  return {
    createRFP,
    isCreating,
    progress,
    previewData,
    createdRFP,
  }
}

