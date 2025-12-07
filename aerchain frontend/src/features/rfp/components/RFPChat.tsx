import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useRFPCreation } from '../hooks/useRFPCreation'
import { Send, Sparkles } from 'lucide-react'

export default function RFPChat() {
  const [input, setInput] = useState('')
  const { createRFP, isCreating, progress, previewData } = useRFPCreation()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !isCreating) {
      createRFP(input)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Create New RFP</h1>
        <p className="text-muted-foreground mt-2">
          Describe what you want to procure in natural language. Our AI will help structure it into an RFP.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            RFP Creation Assistant
          </CardTitle>
          <CardDescription>
            Example: "I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days. We need 20 laptops with 16GB RAM and 15 monitors 27-inch. Payment terms should be net 30, and we need at least 1 year warranty."
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              placeholder="Describe your procurement needs..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={6}
              disabled={isCreating}
              className="resize-none"
            />
            <Button type="submit" disabled={!input.trim() || isCreating} className="w-full">
              {isCreating ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Creating RFP...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Create RFP
                </>
              )}
            </Button>
          </form>

          {progress && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">{progress}</p>
            </div>
          )}

          {previewData && (
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-lg">Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {previewData.title && (
                  <div>
                    <span className="font-semibold">Title:</span> {previewData.title}
                  </div>
                )}
                {previewData.description && (
                  <div>
                    <span className="font-semibold">Description:</span> {previewData.description}
                  </div>
                )}
                {previewData.budget && (
                  <div>
                    <span className="font-semibold">Budget:</span> {previewData.currency || 'USD'} {previewData.budget.toLocaleString()}
                  </div>
                )}
                {previewData.requirements && previewData.requirements.length > 0 && (
                  <div>
                    <span className="font-semibold">Requirements:</span>
                    <ul className="list-disc list-inside ml-2">
                      {previewData.requirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

