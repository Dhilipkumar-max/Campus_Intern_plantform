"use client"

import React from "react"

import { useState, useEffect, useRef, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { 
  Send, 
  Mic, 
  MicOff, 
  Settings, 
  StopCircle,
  Loader2,
  Bot,
  User,
  ArrowLeft,
  CheckCircle,
  AlertCircle
} from "lucide-react"
import Link from "next/link"

function InterviewPracticeContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [interviewType, setInterviewType] = useState(searchParams.get('type') || 'technical')
  const [difficulty, setDifficulty] = useState(searchParams.get('difficulty') || 'intermediate')
  const [targetRole, setTargetRole] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  const [feedback, setFeedback] = useState<Record<string, unknown> | null>(null)
  const [loadingFeedback, setLoadingFeedback] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/interview/chat',
      prepareSendMessagesRequest: ({ messages }) => ({
        body: {
          messages,
          interviewType,
          targetRole,
          difficulty,
          sessionId
        }
      })
    })
  })

  const isStreaming = status === 'streaming'
  const isSubmitting = status === 'submitted'

  useEffect(() => {
    createSession()
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function createSession() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('interview_sessions')
      .insert({
        user_id: user.id,
        interview_type: interviewType,
        target_role: targetRole || 'General',
        difficulty,
        status: 'in_progress'
      })
      .select()
      .single()

    if (!error && data) {
      setSessionId(data.id)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!inputValue.trim() || isStreaming || isSubmitting) return

    const userMessage = inputValue.trim()
    setInputValue('')
    await sendMessage({ text: userMessage })
  }

  async function handleEndInterview() {
    if (messages.length < 4) {
      alert('Please have at least a few exchanges before ending the interview.')
      return
    }

    setLoadingFeedback(true)
    setShowFeedback(true)

    try {
      const response = await fetch('/api/interview/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages,
          interviewType,
          targetRole,
          sessionId
        })
      })

      const data = await response.json()
      if (data.feedback) {
        setFeedback(data.feedback)
      }
    } catch (error) {
      console.error('Failed to get feedback:', error)
    } finally {
      setLoadingFeedback(false)
    }
  }

  function toggleRecording() {
    setIsRecording(!isRecording)
    // Voice recording implementation would go here
  }

  function getMessageText(msg: { parts?: Array<{ type: string; text?: string }> }) {
    if (!msg.parts || !Array.isArray(msg.parts)) return ''
    return msg.parts
      .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
      .map(p => p.text)
      .join('')
  }

  function getScoreColor(score: number) {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b">
        <div className="flex items-center gap-4">
          <Link href="/student/interview">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold capitalize">{interviewType} Interview</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="secondary" className="capitalize">{difficulty}</Badge>
              {targetRole && <span>{targetRole}</span>}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowSettings(true)}>
            <Settings className="h-4 w-4 mr-1" />
            Settings
          </Button>
          <Button 
            variant="destructive" 
            size="sm" 
            onClick={handleEndInterview}
            disabled={messages.length < 2}
          >
            <StopCircle className="h-4 w-4 mr-1" />
            End Interview
          </Button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <Bot className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Ready to Start</h3>
            <p className="text-muted-foreground mb-4">
              Say hello or type your first message to begin the interview
            </p>
            <Button onClick={() => sendMessage({ text: "Hello, I'm ready for my interview." })}>
              Start Interview
            </Button>
          </div>
        )}

        {messages.map((message) => {
          const text = getMessageText(message)
          return (
            <div
              key={message.id}
              className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    <Bot className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
              )}
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}
              >
                <p className="whitespace-pre-wrap">{text}</p>
              </div>
              {message.role === 'user' && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback>
                    <User className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          )
        })}

        {isStreaming && (
          <div className="flex gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary text-primary-foreground">
                <Bot className="h-4 w-4" />
              </AvatarFallback>
            </Avatar>
            <div className="bg-muted rounded-lg px-4 py-2">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="border-t pt-4">
        <div className="flex gap-2">
          <Button
            type="button"
            variant={isRecording ? "destructive" : "outline"}
            size="icon"
            onClick={toggleRecording}
          >
            {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>
          <Textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your response..."
            className="min-h-[60px] max-h-[120px] resize-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSubmit(e)
              }
            }}
          />
          <Button type="submit" disabled={!inputValue.trim() || isStreaming || isSubmitting}>
            {isStreaming || isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Press Enter to send, Shift+Enter for new line
        </p>
      </form>

      {/* Settings Dialog */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Interview Settings</DialogTitle>
            <DialogDescription>
              Customize your interview experience
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Interview Type</Label>
              <Select value={interviewType} onValueChange={setInterviewType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="technical">Technical</SelectItem>
                  <SelectItem value="behavioral">Behavioral</SelectItem>
                  <SelectItem value="hr">HR</SelectItem>
                  <SelectItem value="case-study">Case Study</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Difficulty</Label>
              <Select value={difficulty} onValueChange={setDifficulty}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Target Role</Label>
              <Input
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Software Engineer, Data Analyst"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Feedback Dialog */}
      <Dialog open={showFeedback} onOpenChange={setShowFeedback}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Interview Feedback</DialogTitle>
            <DialogDescription>
              AI-generated analysis of your performance
            </DialogDescription>
          </DialogHeader>

          {loadingFeedback ? (
            <div className="py-12 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Analyzing your interview...</p>
            </div>
          ) : feedback ? (
            <div className="space-y-6 py-4">
              {/* Scores */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { label: 'Overall', key: 'overall_score' },
                  { label: 'Communication', key: 'communication_score' },
                  { label: 'Technical', key: 'technical_score' },
                  { label: 'Problem Solving', key: 'problem_solving_score' },
                  { label: 'Confidence', key: 'confidence_score' }
                ].map((item) => (
                  <Card key={item.key}>
                    <CardContent className="pt-4 text-center">
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className={`text-2xl font-bold ${getScoreColor((feedback as Record<string, number>)[item.key])}`}>
                        {(feedback as Record<string, number>)[item.key]}%
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{(feedback as { summary: string }).summary}</p>
                </CardContent>
              </Card>

              {/* Strengths & Improvements */}
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Strengths
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {((feedback as { strengths: string[] }).strengths || []).map((strength: string, i: number) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="text-green-500 mt-1">+</span>
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-yellow-500" />
                      Areas to Improve
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {((feedback as { areas_for_improvement: string[] }).areas_for_improvement || []).map((area: string, i: number) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="text-yellow-500 mt-1">!</span>
                          {area}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>

              {/* Tips */}
              {(feedback as { tips_for_next_interview: string[] }).tips_for_next_interview && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Tips for Next Interview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {((feedback as { tips_for_next_interview: string[] }).tips_for_next_interview || []).map((tip: string, i: number) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="text-primary">{i + 1}.</span>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              <div className="flex justify-end gap-2">
                <Link href="/student/interview">
                  <Button variant="outline">Back to Interview Hub</Button>
                </Link>
                <Button onClick={() => router.push('/student/interview/practice?type=' + interviewType)}>
                  Practice Again
                </Button>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">No feedback available</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function InterviewPracticePage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-[calc(100vh-8rem)]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    }>
      <InterviewPracticeContent />
    </Suspense>
  )
}
