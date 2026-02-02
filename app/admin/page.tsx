import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SidebarTrigger } from "@/components/ui/sidebar"
import Link from "next/link"
import { 
  Users, 
  Building2, 
  TrendingUp,
  CheckCircle2,
  Clock,
  UserCheck,
  ArrowRight
} from "lucide-react"
import { Button } from "@/components/ui/button"

export default async function AdminDashboard() {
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

  // Get statistics
  const { count: totalStudents } = await supabase
    .from("students")
    .select("*", { count: "exact", head: true })

  const { count: activeDrives } = await supabase
    .from("placement_drives")
    .select("*", { count: "exact", head: true })
    .eq("status", "active")

  const { count: activeInternships } = await supabase
    .from("internships")
    .select("*", { count: "exact", head: true })
    .eq("status", "active")

  const { count: totalApplications } = await supabase
    .from("placement_applications")
    .select("*", { count: "exact", head: true })

  const { count: selectedStudents } = await supabase
    .from("placement_applications")
    .select("*", { count: "exact", head: true })
    .eq("status", "selected")

  // Recent applications
  const { data: recentApps } = await supabase
    .from("placement_applications")
    .select(`
      *,
      students (
        id,
        profiles (full_name, email)
      ),
      placement_drives (company_name, job_title)
    `)
    .order("applied_at", { ascending: false })
    .limit(5)

  // Recent drives
  const { data: recentDrives } = await supabase
    .from("placement_drives")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5)

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="flex items-center gap-4 px-6 h-16">
          <SidebarTrigger />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground">Welcome back, {profile?.full_name || "Admin"}</p>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Total Students
              </CardDescription>
              <CardTitle className="text-3xl">{totalStudents || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Active Drives
              </CardDescription>
              <CardTitle className="text-3xl">{activeDrives || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Active Internships
              </CardDescription>
              <CardTitle className="text-3xl">{activeInternships || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Applications
              </CardDescription>
              <CardTitle className="text-3xl">{totalApplications || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                Placed
              </CardDescription>
              <CardTitle className="text-3xl">{selectedStudents || 0}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="hover:border-primary transition-colors">
            <Link href="/admin/placements/new">
              <CardHeader>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <Building2 className="w-5 h-5 text-primary" />
                </div>
                <CardTitle className="text-base">Create Placement Drive</CardTitle>
                <CardDescription className="text-sm">
                  Add a new placement opportunity
                </CardDescription>
              </CardHeader>
            </Link>
          </Card>
          <Card className="hover:border-primary transition-colors">
            <Link href="/admin/internships/new">
              <CardHeader>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <CardTitle className="text-base">Create Internship</CardTitle>
                <CardDescription className="text-sm">
                  Add a new internship listing
                </CardDescription>
              </CardHeader>
            </Link>
          </Card>
          <Card className="hover:border-primary transition-colors">
            <Link href="/admin/students">
              <CardHeader>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <CardTitle className="text-base">Manage Students</CardTitle>
                <CardDescription className="text-sm">
                  View and manage student profiles
                </CardDescription>
              </CardHeader>
            </Link>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Recent Applications */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Recent Applications</CardTitle>
                <CardDescription>Latest placement applications</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/placements">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentApps && recentApps.length > 0 ? (
                <div className="space-y-4">
                  {recentApps.map((app) => (
                    <div key={app.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">
                          {(app.students as { profiles: { full_name: string } })?.profiles?.full_name || "Unknown"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {app.placement_drives?.job_title} at {app.placement_drives?.company_name}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {app.status === "applied" && <Clock className="w-4 h-4 text-muted-foreground" />}
                        {app.status === "selected" && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                        <span className="text-xs text-muted-foreground capitalize">{app.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No applications yet
                </p>
              )}
            </CardContent>
          </Card>

          {/* Recent Drives */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Recent Drives</CardTitle>
                <CardDescription>Latest placement drives</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/placements">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentDrives && recentDrives.length > 0 ? (
                <div className="space-y-4">
                  {recentDrives.map((drive) => (
                    <div key={drive.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{drive.company_name}</p>
                        <p className="text-xs text-muted-foreground">{drive.job_title}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        drive.status === "active" 
                          ? "bg-green-100 text-green-700" 
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {drive.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No drives created yet
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
