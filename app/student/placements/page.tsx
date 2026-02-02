"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Loader2, Building2, MapPin, Calendar, IndianRupee, Search, CheckCircle, Clock, AlertCircle } from "lucide-react"

interface PlacementDrive {
  id: string
  company_name: string
  job_title: string
  description: string | null
  location: string | null
  package_lpa: number | null
  job_type: string | null
  domain: string | null
  required_skills: string[] | null
  min_cgpa: number | null
  eligible_departments: string[] | null
  eligible_batches: number[] | null
  max_backlogs: number | null
  application_deadline: string | null
  drive_date: string | null
  status: string
}

interface Application {
  id: string
  drive_id: string
  status: string
}

export default function PlacementsPage() {
  const [loading, setLoading] = useState(true)
  const [drives, setDrives] = useState<PlacementDrive[]>([])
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
          .from("placement_applications")
          .select("id, drive_id, status")
          .eq("student_id", studentData.id)

        setApplications(appsData || [])
      }

      const { data: drivesData } = await supabase
        .from("placement_drives")
        .select("*")
        .in("status", ["active", "completed"])
        .order("created_at", { ascending: false })

      setDrives(drivesData || [])
      setLoading(false)
    }

    loadData()
  }, [router])

  const isEligible = (drive: PlacementDrive) => {
    if (!student) return false
    if (drive.min_cgpa && student.cgpa && student.cgpa < drive.min_cgpa) return false
    if (drive.max_backlogs !== null && student.backlogs > drive.max_backlogs) return false
    if (drive.eligible_departments?.length && student.department && !drive.eligible_departments.includes(student.department)) return false
    if (drive.eligible_batches?.length && student.batch_year && !drive.eligible_batches.includes(student.batch_year)) return false
    return true
  }

  const hasApplied = (driveId: string) => {
    return applications.some((app) => app.drive_id === driveId)
  }

  const getApplicationStatus = (driveId: string) => {
    return applications.find((app) => app.drive_id === driveId)?.status
  }

  const handleApply = async (driveId: string) => {
    if (!studentId) return
    setApplyingTo(driveId)

    const supabase = createClient()
    const { data, error } = await supabase
      .from("placement_applications")
      .insert({
        drive_id: driveId,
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

  const filteredDrives = drives.filter((drive) =>
    drive.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    drive.job_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    drive.domain?.toLowerCase().includes(searchQuery.toLowerCase())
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
            <h1 className="text-lg font-semibold">Placement Drives</h1>
            <p className="text-sm text-muted-foreground">Browse and apply to placement opportunities</p>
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

        {/* Drives */}
        {filteredDrives.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDrives.map((drive) => {
              const eligible = isEligible(drive)
              const applied = hasApplied(drive.id)
              const appStatus = getApplicationStatus(drive.id)

              return (
                <Card key={drive.id} className={!eligible ? "opacity-70" : ""}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Building2 className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-base">{drive.job_title}</CardTitle>
                          <CardDescription>{drive.company_name}</CardDescription>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2 text-sm">
                      {drive.location && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          {drive.location}
                        </div>
                      )}
                      {drive.package_lpa && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <IndianRupee className="w-4 h-4" />
                          {drive.package_lpa} LPA
                        </div>
                      )}
                      {drive.application_deadline && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          Deadline: {new Date(drive.application_deadline).toLocaleDateString()}
                        </div>
                      )}
                    </div>

                    {drive.required_skills && drive.required_skills.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {drive.required_skills.slice(0, 4).map((skill) => (
                          <Badge key={skill} variant="outline" className="text-xs">{skill}</Badge>
                        ))}
                        {drive.required_skills.length > 4 && (
                          <Badge variant="outline" className="text-xs">+{drive.required_skills.length - 4}</Badge>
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
                      {eligible && !applied && drive.status === "active" && (
                        <Button
                          size="sm"
                          onClick={() => handleApply(drive.id)}
                          disabled={applyingTo === drive.id}
                        >
                          {applyingTo === drive.id ? (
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
                <Building2 className="w-8 h-8 text-muted-foreground" />
              </div>
              <CardTitle className="mb-2">No placement drives found</CardTitle>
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
