"use client"

import { useState, useEffect, use } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  ArrowLeft, 
  Clock, 
  Target, 
  CheckCircle, 
  AlertCircle,
  TrendingUp,
  BookOpen,
  MessageSquare,
  Bot,
  User
} from "lucide-react"
import Link from "next/link"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface InterviewSession {
  id: string
  interview_type: string
  target_role: string
  difficulty: string
  status: string
  overall_score: number | null
  feedback: {
    overall_score: number
    communication_score: number
    technical_score: number
    problem_solving_score: number
    confidence_score: number
    summary: string
    strengths: string[]
    areas_for_improvement: string[]
    specific_feedback: { question: string; answer_quality: string; suggestion: string }[]
    recommended_resources: { topic: string; resource_type: string; description: string }[]
    tips_for_next_interview: string[]
  } | null
  messages: { role: string; content: string }[]
  created_at: string
}

export default function SessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [session, setSession] = useState<InterviewSession | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadSession()
  }, [id])

  async function loadSession() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('interview_sessions')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!error && data) {
      setSession(data)
    }
    setLoading(false)
  }

  function getScoreColor(score: number) {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  function getProgressColor(score: number) {
    if (score >= 80) return 'bg-green-500'
    if (score >= 60) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold mb-2">Session Not Found</h2>
        <p className="text-muted-foreground mb-4">The interview session you're looking for doesn't exist.</p>
        <Link href="/student/interview">
          <Button>Back to Interview Hub</Button>
        </Link>
      </div>
    )
  }

  const feedback = session.feedback

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/student/interview">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold capitalize">{session.interview_type} Interview</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              <Badge variant="secondary" className="capitalize">{session.difficulty}</Badge>
              <span>{session.target_role}</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {new Date(session.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
        {session.status === 'completed' && feedback && (
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Overall Score</p>
            <p className={`text-3xl font-bold ${getScoreColor(feedback.overall_score)}`}>
              {feedback.overall_score}%
            </p>
          </div>
        )}
      </div>

      {feedback ? (
        <>
          {/* Score Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Performance Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  { label: 'Communication', score: feedback.communication_score },
                  { label: 'Technical Skills', score: feedback.technical_score },
                  { label: 'Problem Solving', score: feedback.problem_solving_score },
                  { label: 'Confidence', score: feedback.confidence_score }
                ].map((item) => (
                  <div key={item.label} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{item.label}</span>
                      <span className={`font-medium ${getScoreColor(item.score)}`}>{item.score}%</span>
                    </div>
                    <Progress value={item.score} className={`h-2 ${getProgressColor(item.score)}`} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{feedback.summary}</p>
            </CardContent>
          </Card>

          {/* Strengths & Areas to Improve */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  Strengths
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {feedback.strengths.map((strength, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-green-500 mt-1">+</span>
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-yellow-600">
                  <AlertCircle className="h-5 w-5" />
                  Areas to Improve
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {feedback.areas_for_improvement.map((area, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-yellow-500 mt-1">!</span>
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Specific Feedback */}
          {feedback.specific_feedback && feedback.specific_feedback.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Question-by-Question Feedback
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {feedback.specific_feedback.map((item, i) => (
                    <div key={i} className="border-b pb-4 last:border-0">
                      <h4 className="font-medium mb-2">Q: {item.question}</h4>
                      <p className="text-sm text-muted-foreground mb-1">
                        <span className="font-medium">Quality:</span> {item.answer_quality}
                      </p>
                      <p className="text-sm text-primary">
                        <span className="font-medium">Suggestion:</span> {item.suggestion}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Tips for Next Interview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2">
                {feedback.tips_for_next_interview.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-medium text-primary">{i + 1}.</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          {/* Recommended Resources */}
          {feedback.recommended_resources && feedback.recommended_resources.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Recommended Resources
                </CardTitle>
                <CardDescription>
                  Study materials to help you improve
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  {feedback.recommended_resources.map((resource, i) => (
                    <div key={i} className="border rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary">{resource.resource_type}</Badge>
                        <h4 className="font-medium">{resource.topic}</h4>
                      </div>
                      <p className="text-sm text-muted-foreground">{resource.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Feedback Available</h3>
            <p className="text-muted-foreground mb-4">
              This interview session was not completed or feedback was not generated.
            </p>
            <Link href={`/student/interview/practice?type=${session.interview_type}&difficulty=${session.difficulty}`}>
              <Button>Try Again</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Conversation History */}
      {session.messages && session.messages.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Conversation History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {session.messages.map((message, i) => (
                <div
                  key={i}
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
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                  {message.role === 'user' && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex justify-center gap-4">
        <Link href="/student/interview">
          <Button variant="outline">Back to Interview Hub</Button>
        </Link>
        <Link href={`/student/interview/practice?type=${session.interview_type}&difficulty=${session.difficulty}`}>
          <Button>Practice Again</Button>
        </Link>
      </div>
    </div>
  )
}
