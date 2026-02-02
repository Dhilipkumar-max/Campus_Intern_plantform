"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Loader2, Plus, FileText, Star, Trash2 } from "lucide-react"

interface Resume {
  id: string
  title: string
  target_role: string | null
  ats_score: number | null
  is_primary: boolean
  updated_at: string
}

export default function ResumesPage() {
  const [loading, setLoading] = useState(true)
  const [resumes, setResumes] = useState<Resume[]>([])
  const [studentId, setStudentId] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    async function loadResumes() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      const { data: student } = await supabase
        .from("students")
        .select("id")
        .eq("user_id", user.id)
        .single()

      if (student) {
        setStudentId(student.id)
        const { data: resumesData } = await supabase
          .from("resumes")
          .select("*")
          .eq("student_id", student.id)
          .order("updated_at", { ascending: false })

        setResumes(resumesData || [])
      }

      setLoading(false)
    }

    loadResumes()
  }, [router])

  const handleDelete = async (id: string) => {
    const supabase = createClient()
    await supabase.from("resumes").delete().eq("id", id)
    setResumes(resumes.filter((r) => r.id !== id))
  }

  const handleSetPrimary = async (id: string) => {
    if (!studentId) return
    const supabase = createClient()

    // Reset all to non-primary
    await supabase
      .from("resumes")
      .update({ is_primary: false })
      .eq("student_id", studentId)

    // Set selected as primary
    await supabase
      .from("resumes")
      .update({ is_primary: true })
      .eq("id", id)

    setResumes(resumes.map((r) => ({
      ...r,
      is_primary: r.id === id
    })))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLoading(true)

    // Simulate parsing delay
    await new Promise(resolve => setTimeout(resolve, 1500))

    // Dummy parsed data
    const dummyParsedData = {
      title: "Imported Resume - " + file.name.split('.')[0],
      target_role: "Senior Full Stack Dev",
      summary: "Experienced Full Stack Developer with 5+ years of experience in building scalable web applications. Proficient in React, Node.js, and Cloud technologies. Proven track record of leading teams and delivering high-quality software solutions.",
      skills: ["React", "Node.js", "TypeScript", "AWS", "Docker", "PostgreSQL", "GraphQL", "CI/CD"],
      education: [
        { degree: "B.Tech Computer Science", institution: "Tech University", year: "2020", gpa: "3.8" }
      ],
      experience: [
        {
          title: "Senior Developer",
          company: "Tech Corp",
          duration: "2022 - Present",
          description: "Led a team of 5 developers. Architected microservices. Improved system performance by 30%."
        },
        {
          title: "Software Engineer",
          company: "Startup Inc",
          duration: "2020 - 2022",
          description: "Full stack development using MERN stack. Implemented real-time features."
        }
      ],
      projects: [
        {
          title: "E-commerce Platform",
          description: "Built a scalable e-commerce platform handling 10k+ daily users.",
          technologies: "Next.js, Stripe, Supabase"
        }
      ],
      certifications: [
        { name: "AWS Certified Solutions Architect", issuer: "Amazon Web Services", date: "2023" }
      ]
    }

    // Save to localStorage to pass to the new page
    if (typeof window !== 'undefined') {
      localStorage.setItem('importedResumeData', JSON.stringify(dummyParsedData))
    }

    router.push("/student/resume/new")
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="flex items-center gap-4 px-6 h-16">
          <SidebarTrigger />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">ResumeWise AI</h1>
            <p className="text-sm text-muted-foreground">Build and optimize your resumes</p>
          </div>
          <Button asChild>
            <Link href="/student/resume/new">
              <Plus className="w-4 h-4 mr-2" />
              Create Resume
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6">
        {resumes.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resumes.map((resume) => (
              <Card key={resume.id} className="relative">
                {resume.is_primary && (
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-primary">
                      <Star className="w-3 h-3 mr-1 fill-current" />
                      Primary
                    </Badge>
                  </div>
                )}
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{resume.title}</CardTitle>
                      {resume.target_role && (
                        <CardDescription>{resume.target_role}</CardDescription>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {resume.ats_score !== null && (
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="text-sm text-muted-foreground">ATS Score</span>
                      <span className={`text-lg font-bold ${resume.ats_score >= 80 ? "text-green-600" :
                        resume.ats_score >= 60 ? "text-yellow-600" :
                          "text-red-600"
                        }`}>
                        {resume.ats_score}%
                      </span>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Last updated: {new Date(resume.updated_at).toLocaleDateString()}
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" asChild className="flex-1">
                      <Link href={`/student/resume/${resume.id}`}>Edit</Link>
                    </Button>
                    {!resume.is_primary && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSetPrimary(resume.id)}
                      >
                        <Star className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive hover:text-destructive bg-transparent"
                      onClick={() => handleDelete(resume.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="max-w-md mx-auto">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="mb-2">No resumes yet</CardTitle>
              <CardDescription className="text-center mb-4">
                Create your first AI-optimized resume to stand out to recruiters
              </CardDescription>
              <Button asChild>
                <Link href="/student/resume/new">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Resume
                </Link>
              </Button>
              <div className="mt-4 relative">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={handleImport}
                />
                <Button variant="outline" className="w-full">
                  <FileText className="w-4 h-4 mr-2" />
                  Import & Analyze Resume
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
