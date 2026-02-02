"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Loader2, TrendingUp, MapPin, Calendar, Wallet, Search, CheckCircle, Clock, AlertCircle } from "lucide-react"

interface Internship {
  id: string
  company_name: string
  title: string
  description: string | null
  location: string | null
  duration: string | null
  stipend: string | null
  domain: string | null
  required_skills: string[] | null
  min_cgpa: number | null
  eligible_departments: string[] | null
  eligible_batches: number[] | null
  max_backlogs: number | null
  application_deadline: string | null
  start_date: string | null
  status: string
}

interface Application {
  id: string
  internship_id: string
  status: string
}

export default function InternshipsPage() {
  const [loading, setLoading] = useState(true)
  const [internships, setInternships] = useState<Internship[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [studentId, setStudentId] = useState<string | null>(null)
  const [student, setStudent] = useState<{ cgpa: number | null; department: string | null; batch_year: number | null; backlogs: number } | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [applyingTo, setApplyingTo] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    async function loadData() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push("/auth/login")
        return
      }

      const { data: studentData } = await supabase
        .from("students")
        .select("id, cgpa, department, batch_year, backlogs")
        .eq("user_id", user.id)
        .single()

      if (studentData) {
        setStudentId(studentData.id)
        setStudent(studentData)

        const { data: appsData } = await supabase
          .from("internship_applications")
          .select("id, internship_id, status")
          .eq("student_id", studentData.id)

        setApplications(appsData || [])
      }

      const { data: internshipsData } = await supabase
        .from("internships")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false })

      setInternships(internshipsData || [])
      setLoading(false)
    }

    loadData()
  }, [router])

  const isEligible = (internship: Internship) => {
    if (!student) return false
    if (internship.min_cgpa && student.cgpa && student.cgpa < internship.min_cgpa) return false
    if (internship.max_backlogs !== null && student.backlogs > internship.max_backlogs) return false
    if (internship.eligible_departments?.length && student.department && !internship.eligible_departments.includes(student.department)) return false
    if (internship.eligible_batches?.length && student.batch_year && !internship.eligible_batches.includes(student.batch_year)) return false
    return true
  }

  const hasApplied = (internshipId: string) => {
    return applications.some((app) => app.internship_id === internshipId)
  }

  const getApplicationStatus = (internshipId: string) => {
    return applications.find((app) => app.internship_id === internshipId)?.status
  }

  const handleApply = async (internshipId: string) => {
    if (!studentId) return
    setApplyingTo(internshipId)

    const supabase = createClient()
    const { data, error } = await supabase
      .from("internship_applications")
      .insert({
        internship_id: internshipId,
        student_id: studentId,
        status: "applied",
      })
      .select()
      .single()

    if (!error && data) {
      setApplications([...applications, data])
    }

    setApplyingTo(null)
  }

  const filteredInternships = internships.filter((internship) =>
    internship.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    internship.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    internship.domain?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "applied":
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" /> Applied</Badge>
      case "shortlisted":
        return <Badge className="bg-primary"><CheckCircle className="w-3 h-3 mr-1" /> Shortlisted</Badge>
      case "selected":
        return <Badge className="bg-green-600 text-white"><CheckCircle className="w-3 h-3 mr-1" /> Selected</Badge>
      case "rejected":
        return <Badge variant="destructive"><AlertCircle className="w-3 h-3 mr-1" /> Rejected</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="flex items-center gap-4 px-6 h-16">
          <SidebarTrigger />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Internships</h1>
            <p className="text-sm text-muted-foreground">Browse and apply to internship opportunities</p>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 space-y-6">
        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by company, role, or domain..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Internships */}
        {filteredInternships.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInternships.map((internship) => {
              const eligible = isEligible(internship)
              const applied = hasApplied(internship.id)
              const appStatus = getApplicationStatus(internship.id)

              return (
                <Card key={internship.id} className={!eligible ? "opacity-70" : ""}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                          <TrendingUp className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-base">{internship.title}</CardTitle>
                          <CardDescription>{internship.company_name}</CardDescription>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2 text-sm">
                      {internship.location && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          {internship.location}
                        </div>
                      )}
                      {internship.duration && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          {internship.duration}
                        </div>
                      )}
                      {internship.stipend && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Wallet className="w-4 h-4" />
                          {internship.stipend}
                        </div>
                      )}
                    </div>

                    {internship.required_skills && internship.required_skills.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {internship.required_skills.slice(0, 4).map((skill) => (
                          <Badge key={skill} variant="outline" className="text-xs">{skill}</Badge>
                        ))}
                        {internship.required_skills.length > 4 && (
                          <Badge variant="outline" className="text-xs">+{internship.required_skills.length - 4}</Badge>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      {!eligible ? (
                        <Badge variant="outline" className="text-destructive border-destructive">
                          Not Eligible
                        </Badge>
                      ) : applied ? (
                        getStatusBadge(appStatus || "applied")
                      ) : (
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          Eligible
                        </Badge>
                      )}
                      {eligible && !applied && (
                        <Button
                          size="sm"
                          onClick={() => handleApply(internship.id)}
                          disabled={applyingTo === internship.id}
                        >
                          {applyingTo === internship.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            "Apply Now"
                          )}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card className="max-w-md mx-auto">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <TrendingUp className="w-8 h-8 text-muted-foreground" />
              </div>
              <CardTitle className="mb-2">No internships found</CardTitle>
              <CardDescription className="text-center">
                {searchQuery ? "Try adjusting your search query" : "Check back later for new opportunities"}
              </CardDescription>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
