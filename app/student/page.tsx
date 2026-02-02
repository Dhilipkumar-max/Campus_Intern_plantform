import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { SidebarTrigger } from "@/components/ui/sidebar"
import Link from "next/link"
import { 
  User, 
  FileText, 
  Mic, 
  Building2, 
  TrendingUp,
  Bell,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertCircle
} from "lucide-react"

export default async function StudentDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  const { data: student } = await supabase
    .from("students")
    .select("*")
    .eq("user_id", user.id)
    .single()

  // Get counts
  const { count: skillsCount } = await supabase
    .from("skills")
    .select("*", { count: "exact", head: true })
    .eq("student_id", student?.id)

  const { count: projectsCount } = await supabase
    .from("projects")
    .select("*", { count: "exact", head: true })
    .eq("student_id", student?.id)

  const { count: certsCount } = await supabase
    .from("certifications")
    .select("*", { count: "exact", head: true })
    .eq("student_id", student?.id)

  const { data: internshipApps } = await supabase
    .from("internship_applications")
    .select("*, internships(*)")
    .eq("student_id", student?.id)
    .limit(5)

  const { data: placementApps } = await supabase
    .from("placement_applications")
    .select("*, placement_drives(*)")
    .eq("student_id", student?.id)
    .limit(5)

  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_read", false)
    .limit(5)

  // Calculate profile completion
  let completion = 20 // Base for having an account
  if (profile?.full_name) completion += 10
  if (student?.department) completion += 10
  if (student?.cgpa) completion += 15
  if ((skillsCount || 0) > 0) completion += 15
  if ((projectsCount || 0) > 0) completion += 15
  if ((certsCount || 0) > 0) completion += 15

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "applied":
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" /> Applied</Badge>
      case "shortlisted":
        return <Badge className="bg-primary"><CheckCircle2 className="w-3 h-3 mr-1" /> Shortlisted</Badge>
      case "selected":
        return <Badge className="bg-green-600 text-white"><CheckCircle2 className="w-3 h-3 mr-1" /> Selected</Badge>
      case "rejected":
        return <Badge variant="destructive"><AlertCircle className="w-3 h-3 mr-1" /> Rejected</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="flex items-center gap-4 px-6 h-16">
          <SidebarTrigger />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Dashboard</h1>
            <p className="text-sm text-muted-foreground">Welcome back, {profile?.full_name || "Student"}</p>
          </div>
          <Button variant="outline" size="icon" asChild>
            <Link href="/student/notifications">
              <Bell className="w-4 h-4" />
              {(notifications?.length || 0) > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                  {notifications?.length}
                </span>
              )}
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6 space-y-6">
        {/* Profile Completion Card */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Profile Completion</CardTitle>
                <CardDescription>Complete your profile to increase visibility</CardDescription>
              </div>
              <span className="text-2xl font-bold text-primary">{completion}%</span>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={completion} className="h-2 mb-4" />
            <div className="flex flex-wrap gap-2">
              {!profile?.full_name && (
                <Badge variant="outline" className="text-muted-foreground">Add full name</Badge>
              )}
              {!student?.cgpa && (
                <Badge variant="outline" className="text-muted-foreground">Add CGPA</Badge>
              )}
              {(skillsCount || 0) === 0 && (
                <Badge variant="outline" className="text-muted-foreground">Add skills</Badge>
              )}
              {(projectsCount || 0) === 0 && (
                <Badge variant="outline" className="text-muted-foreground">Add projects</Badge>
              )}
              {(certsCount || 0) === 0 && (
                <Badge variant="outline" className="text-muted-foreground">Add certifications</Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Skills</CardDescription>
              <CardTitle className="text-2xl">{skillsCount || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Projects</CardDescription>
              <CardTitle className="text-2xl">{projectsCount || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Certifications</CardDescription>
              <CardTitle className="text-2xl">{certsCount || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>CGPA</CardDescription>
              <CardTitle className="text-2xl">{student?.cgpa || "N/A"}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="hover:border-primary transition-colors">
            <Link href="/student/profile">
              <CardHeader>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <CardTitle className="text-base">Update Profile</CardTitle>
                <CardDescription className="text-sm">
                  Complete your profile details
                </CardDescription>
              </CardHeader>
            </Link>
          </Card>
          <Card className="hover:border-primary transition-colors">
            <Link href="/student/resume">
              <CardHeader>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <CardTitle className="text-base">Build Resume</CardTitle>
                <CardDescription className="text-sm">
                  Create AI-powered resume
                </CardDescription>
              </CardHeader>
            </Link>
          </Card>
          <Card className="hover:border-primary transition-colors">
            <Link href="/student/interview">
              <CardHeader>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <Mic className="w-5 h-5 text-primary" />
                </div>
                <CardTitle className="text-base">Practice Interview</CardTitle>
                <CardDescription className="text-sm">
                  AI voice interview prep
                </CardDescription>
              </CardHeader>
            </Link>
          </Card>
          <Card className="hover:border-primary transition-colors">
            <Link href="/student/placements">
              <CardHeader>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <Building2 className="w-5 h-5 text-primary" />
                </div>
                <CardTitle className="text-base">View Drives</CardTitle>
                <CardDescription className="text-sm">
                  Browse placement drives
                </CardDescription>
              </CardHeader>
            </Link>
          </Card>
        </div>

        {/* Applications */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Internship Applications */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Internship Applications</CardTitle>
                <CardDescription>Your recent internship applications</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/student/internships">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {internshipApps && internshipApps.length > 0 ? (
                <div className="space-y-4">
                  {internshipApps.map((app) => (
                    <div key={app.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{app.internships?.title}</p>
                        <p className="text-xs text-muted-foreground">{app.internships?.company_name}</p>
                      </div>
                      {getStatusBadge(app.status)}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <TrendingUp className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No applications yet</p>
                  <Button variant="link" size="sm" asChild>
                    <Link href="/student/internships">Browse Internships</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Placement Applications */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Placement Applications</CardTitle>
                <CardDescription>Your recent placement applications</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/student/placements">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {placementApps && placementApps.length > 0 ? (
                <div className="space-y-4">
                  {placementApps.map((app) => (
                    <div key={app.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{app.placement_drives?.job_title}</p>
                        <p className="text-xs text-muted-foreground">{app.placement_drives?.company_name}</p>
                      </div>
                      {getStatusBadge(app.status)}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Building2 className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No applications yet</p>
                  <Button variant="link" size="sm" asChild>
                    <Link href="/student/placements">Browse Placements</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
