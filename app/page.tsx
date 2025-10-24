'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import parseLLMJson from '@/utils/jsonParser'
import { Copy, RefreshCw, RotateCcw, Loader2 } from 'lucide-react'

const POEM_STYLES = [
  'Sonnet',
  'Free Verse',
  'Haiku',
  'Limerick',
  'Ballad',
  'Acrostic',
  'Narrative',
  'Lyrical',
]

const MOODS = [
  'Happy',
  'Melancholic',
  'Mysterious',
  'Inspirational',
  'Peaceful',
  'Romantic',
  'Playful',
  'Contemplative',
]

interface PoemResult {
  poem: string
  style: string
  topic: string
  mood: string
  line_count: number
  confidence: number
}

interface ApiResponse {
  success: boolean
  response?: string
  error?: string
}

export default function HomePage() {
  const [topic, setTopic] = useState('')
  const [style, setStyle] = useState('')
  const [mood, setMood] = useState('')
  const [loading, setLoading] = useState(false)
  const [poemData, setPoemData] = useState<PoemResult | null>(null)
  const [copied, setCopied] = useState(false)

  const handleGeneratePoem = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!topic.trim() || !style) {
      alert('Please fill in topic and style')
      return
    }

    setLoading(true)

    try {
      const moodText = mood ? ` with a ${mood.toLowerCase()} mood` : ''
      const message = `Generate a ${style} poem about "${topic}"${moodText}. Return only valid JSON with this exact structure: {"result": {"poem": "the poem text", "style": "${style}", "topic": "${topic}", "mood": "${mood || ''}", "line_count": <number>, "confidence": <0-1>}, "metadata": {"processing_time": "<time>", "model_used": "LLM Service", "generation_successful": true}}`

      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          agent_id: '68fb6528058210757bf638ba',
          user_id: `user-${Date.now()}`,
          session_id: `session-${Date.now()}`,
        }),
      })

      const result: ApiResponse = await response.json()

      if (result.success && result.response) {
        const parsed = parseLLMJson(result.response, null)

        if (parsed && parsed.result) {
          setPoemData(parsed.result)
        } else {
          alert('Failed to parse poem response')
        }
      } else {
        alert(result.error || 'Failed to generate poem')
      }
    } catch (error) {
      alert('Error generating poem: ' + (error instanceof Error ? error.message : 'Unknown error'))
    } finally {
      setLoading(false)
    }
  }

  const handleCopyPoem = async () => {
    if (poemData?.poem) {
      try {
        await navigator.clipboard.writeText(poemData.poem)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (error) {
        alert('Failed to copy poem')
      }
    }
  }

  const handleGenerateAgain = async (e: React.FormEvent) => {
    e.preventDefault()
    await handleGeneratePoem(e)
  }

  const handleStartOver = () => {
    setTopic('')
    setStyle('')
    setMood('')
    setPoemData(null)
    setCopied(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {!poemData ? (
          <Card className="border-0 shadow-lg">
            <CardHeader className="text-center pb-6">
              <h1 className="text-4xl font-light text-slate-800 mb-2">Generate a Poem</h1>
              <p className="text-slate-500 text-sm">Create unique poetry with your chosen style and mood</p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleGeneratePoem} className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">Topic</label>
                  <Input
                    type="text"
                    placeholder="Enter a topic or subject..."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="border-slate-200 focus:border-slate-400"
                    disabled={loading}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">Poem Style</label>
                  <Select value={style} onValueChange={setStyle} disabled={loading}>
                    <SelectTrigger className="border-slate-200 focus:border-slate-400">
                      <SelectValue placeholder="Select a style..." />
                    </SelectTrigger>
                    <SelectContent>
                      {POEM_STYLES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">Mood (Optional)</label>
                  <Select value={mood} onValueChange={setMood} disabled={loading}>
                    <SelectTrigger className="border-slate-200 focus:border-slate-400">
                      <SelectValue placeholder="Select a mood..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {MOODS.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-slate-800 hover:bg-slate-900 text-white"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    'Generate Poem'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-0 shadow-lg">
            <CardHeader className="text-center pb-8">
              <div className="mb-6">
                <div className="inline-flex gap-2 text-sm text-slate-600">
                  <span className="px-3 py-1 bg-slate-100 rounded-full">{poemData.style}</span>
                  {poemData.mood && (
                    <span className="px-3 py-1 bg-slate-100 rounded-full">{poemData.mood}</span>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="text-center space-y-4">
                <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide">Poem</h2>
                <div className="bg-slate-50 rounded-lg p-8 border border-slate-200">
                  <p className="text-xl leading-relaxed text-slate-800 whitespace-pre-wrap font-light">
                    {poemData.poem}
                  </p>
                </div>
              </div>

              <div className="text-center space-y-2 text-xs text-slate-500">
                <p>{poemData.line_count} lines • Confidence: {(poemData.confidence * 100).toFixed(0)}%</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Button
                  onClick={handleCopyPoem}
                  variant="outline"
                  className="border-slate-200 hover:bg-slate-50"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  {copied ? 'Copied!' : 'Copy'}
                </Button>
                <Button
                  onClick={handleGenerateAgain}
                  disabled={loading}
                  variant="outline"
                  className="border-slate-200 hover:bg-slate-50"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Generate Again
                </Button>
                <Button
                  onClick={handleStartOver}
                  variant="outline"
                  className="border-slate-200 hover:bg-slate-50"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Start Over
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
