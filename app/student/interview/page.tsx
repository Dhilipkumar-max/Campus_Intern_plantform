"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  MessageSquare, 
  Clock, 
  Target, 
  TrendingUp, 
  Play, 
  History,
  Brain,
  Briefcase,
  Users,
  FileText,
  Star,
  ChevronRight
} from "lucide-react"
import Link from "next/link"

interface InterviewSession {
  id: string
  interview_type: string
  target_role: string
  difficulty: string
  status: string
  overall_score: number | null
  created_at: string
}

export default function InterviewPage() {
  const [sessions, setSessions] = useState<InterviewSession[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalSessions: 0,
    avgScore: 0,
    completedSessions: 0,
    improvementRate: 0
  })
  const supabase = createClient()

  useEffect(() => {
    loadSessions()
  }, [])

  async function loadSessions() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('interview_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10)

    if (!error && data) {
      setSessions(data)
      
      const completed = data.filter(s => s.status === 'completed')
      const scores = completed.filter(s => s.overall_score !== null).map(s => s.overall_score as number)
      
      setStats({
        totalSessions: data.length,
        completedSessions: completed.length,
        avgScore: scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
        improvementRate: scores.length >= 2 
          ? Math.round(((scores[0] - scores[scores.length - 1]) / scores[scores.length - 1]) * 100)
          : 0
      })
    }
    setLoading(false)
  }

  const interviewTypes = [
    {
      id: 'technical',
      title: 'Technical Interview',
      description: 'Practice coding, system design, and technical problem-solving',
      icon: Brain,
      color: 'bg-blue-500',
      topics: ['Data Structures', 'Algorithms', 'System Design', 'Coding']
    },
    {
      id: 'behavioral',
      title: 'Behavioral Interview',
      description: 'Practice STAR method responses for behavioral questions',
      icon: Users,
      color: 'bg-green-500',
      topics: ['Leadership', 'Teamwork', 'Conflict Resolution', 'Problem Solving']
    },
    {
      id: 'hr',
      title: 'HR Interview',
      description: 'Practice common HR questions about career and expectations',
      icon: Briefcase,
      color: 'bg-purple-500',
      topics: ['Career Goals', 'Salary Negotiation', 'Company Fit', 'Availability']
    },
    {
      id: 'case-study',
      title: 'Case Study Interview',
      description: 'Practice analyzing real-world business scenarios',
      icon: FileText,
      color: 'bg-orange-500',
      topics: ['Market Analysis', 'Strategy', 'Problem Solving', 'Presentation']
    }
  ]

  const difficultyLevels = [
    { id: 'beginner', label: 'Beginner', description: 'For freshers and entry-level' },
    { id: 'intermediate', label: 'Intermediate', description: 'For 1-3 years experience' },
    { id: 'advanced', label: 'Advanced', description: 'For senior positions' }
  ]

  function getScoreColor(score: number) {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  function getStatusBadge(status: string) {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-700">Completed</Badge>
      case 'in_progress':
        return <Badge className="bg-blue-100 text-blue-700">In Progress</Badge>
      default:
        return <Badge variant="secondary">Draft</Badge>
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">PrepWise AI Interview</h1>
        <p className="text-muted-foreground mt-2">
          Practice with AI-powered mock interviews and get personalized feedback
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Sessions</p>
                <p className="text-2xl font-bold">{stats.totalSessions}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-primary opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{stats.completedSessions}</p>
              </div>
              <Target className="h-8 w-8 text-green-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Score</p>
                <p className={`text-2xl font-bold ${stats.avgScore > 0 ? getScoreColor(stats.avgScore) : ''}`}>
                  {stats.avgScore > 0 ? `${stats.avgScore}%` : 'N/A'}
                </p>
              </div>
              <Star className="h-8 w-8 text-yellow-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Improvement</p>
                <p className={`text-2xl font-bold ${stats.improvementRate > 0 ? 'text-green-600' : stats.improvementRate < 0 ? 'text-red-600' : ''}`}>
                  {stats.improvementRate !== 0 ? `${stats.improvementRate > 0 ? '+' : ''}${stats.improvementRate}%` : 'N/A'}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="practice" className="space-y-6">
        <TabsList>
          <TabsTrigger value="practice">Start Practice</TabsTrigger>
          <TabsTrigger value="history">Session History</TabsTrigger>
        </TabsList>

        <TabsContent value="practice" className="space-y-6">
          {/* Interview Types */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Choose Interview Type</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {interviewTypes.map((type) => (
                <Card key={type.id} className="hover:shadow-md transition-shadow cursor-pointer group">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className={`p-3 rounded-lg ${type.color}`}>
                        <type.icon className="h-6 w-6 text-white" />
                      </div>
                      <Link href={`/student/interview/practice?type=${type.id}`}>
                        <Button size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <Play className="h-4 w-4 mr-1" />
                          Start
                        </Button>
                      </Link>
                    </div>
                    <CardTitle className="text-lg">{type.title}</CardTitle>
                    <CardDescription>{type.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {type.topics.map((topic) => (
                        <Badge key={topic} variant="secondary" className="text-xs">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Quick Start */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Start Interview</CardTitle>
              <CardDescription>
                Start a practice session with default settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {difficultyLevels.map((level) => (
                  <Link key={level.id} href={`/student/interview/practice?type=technical&difficulty=${level.id}`}>
                    <Button variant="outline" className="flex flex-col items-start h-auto py-3 px-4 bg-transparent">
                      <span className="font-medium">{level.label}</span>
                      <span className="text-xs text-muted-foreground">{level.description}</span>
                    </Button>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
            </div>
          ) : sessions.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No interview sessions yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start your first mock interview to see your history here
                </p>
                <Link href="/student/interview/practice?type=technical">
                  <Button>
                    <Play className="h-4 w-4 mr-2" />
                    Start First Interview
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => (
                <Card key={session.id} className="hover:shadow-sm transition-shadow">
                  <CardContent className="py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-primary/10">
                          {session.interview_type === 'technical' && <Brain className="h-5 w-5 text-primary" />}
                          {session.interview_type === 'behavioral' && <Users className="h-5 w-5 text-primary" />}
                          {session.interview_type === 'hr' && <Briefcase className="h-5 w-5 text-primary" />}
                          {session.interview_type === 'case-study' && <FileText className="h-5 w-5 text-primary" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium capitalize">{session.interview_type} Interview</h3>
                            {getStatusBadge(session.status)}
                          </div>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                            <span>{session.target_role || 'General'}</span>
                            <span className="capitalize">{session.difficulty}</span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(session.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {session.overall_score !== null && (
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">Score</p>
                            <p className={`text-xl font-bold ${getScoreColor(session.overall_score)}`}>
                              {session.overall_score}%
                            </p>
                          </div>
                        )}
                        <Link href={`/student/interview/session/${session.id}`}>
                          <Button variant="ghost" size="icon">
                            <ChevronRight className="h-5 w-5" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
