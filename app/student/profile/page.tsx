"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Save, CheckCircle, AlertCircle } from "lucide-react"

const departments = [
  "Computer Science",
  "Information Technology",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Other",
]

export default function ProfilePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [profile, setProfile] = useState({
    full_name: "",
    phone: "",
  })
  const [student, setStudent] = useState({
    roll_number: "",
    department: "",
    batch_year: "",
    current_year: "",
    cgpa: "",
    backlogs: "",
    career_interest: "",
    about: "",
    linkedin_url: "",
    github_url: "",
    portfolio_url: "",
  })
  const router = useRouter()

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push("/auth/login")
        return
      }

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single()

      const { data: studentData } = await supabase
        .from("students")
        .select("*")
        .eq("user_id", user.id)
        .single()

      if (profileData) {
        setProfile({
          full_name: profileData.full_name || "",
          phone: profileData.phone || "",
        })
      }

      if (studentData) {
        setStudent({
          roll_number: studentData.roll_number || "",
          department: studentData.department || "",
          batch_year: studentData.batch_year?.toString() || "",
          current_year: studentData.current_year?.toString() || "",
          cgpa: studentData.cgpa?.toString() || "",
          backlogs: studentData.backlogs?.toString() || "0",
          career_interest: studentData.career_interest || "",
          about: studentData.about || "",
          linkedin_url: studentData.linkedin_url || "",
          github_url: studentData.github_url || "",
          portfolio_url: studentData.portfolio_url || "",
        })
      }

      setLoading(false)
    }

    loadProfile()
  }, [router])

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return

    // Update profile
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        full_name: profile.full_name,
        phone: profile.phone,
      })
      .eq("id", user.id)

    if (profileError) {
      setMessage({ type: "error", text: profileError.message })
      setSaving(false)
      return
    }

    // Update student
    const { error: studentError } = await supabase
      .from("students")
      .update({
        roll_number: student.roll_number || null,
        department: student.department || null,
        batch_year: student.batch_year ? parseInt(student.batch_year) : null,
        current_year: student.current_year ? parseInt(student.current_year) : null,
        cgpa: student.cgpa ? parseFloat(student.cgpa) : null,
        backlogs: student.backlogs ? parseInt(student.backlogs) : 0,
        career_interest: student.career_interest || null,
        about: student.about || null,
        linkedin_url: student.linkedin_url || null,
        github_url: student.github_url || null,
        portfolio_url: student.portfolio_url || null,
      })
      .eq("user_id", user.id)

    if (studentError) {
      setMessage({ type: "error", text: studentError.message })
      setSaving(false)
      return
    }

    setMessage({ type: "success", text: "Profile updated successfully!" })
    setSaving(false)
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
            <h1 className="text-lg font-semibold">Profile Settings</h1>
            <p className="text-sm text-muted-foreground">Manage your personal information</p>
          </div>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Save Changes
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6 space-y-6 max-w-4xl">
        {message && (
          <Alert variant={message.type === "error" ? "destructive" : "default"}>
            {message.type === "success" ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Your basic personal details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <Input
                  id="full_name"
                  value={profile.full_name}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  placeholder="Enter your full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  placeholder="+91 9876543210"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="about">About</Label>
              <Textarea
                id="about"
                value={student.about}
                onChange={(e) => setStudent({ ...student, about: e.target.value })}
                placeholder="Tell us about yourself..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Academic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Academic Information</CardTitle>
            <CardDescription>Your college and academic details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="roll_number">Roll Number</Label>
                <Input
                  id="roll_number"
                  value={student.roll_number}
                  onChange={(e) => setStudent({ ...student, roll_number: e.target.value })}
                  placeholder="Enter your roll number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select
                  value={student.department}
                  onValueChange={(value) => setStudent({ ...student, department: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="batch_year">Batch Year</Label>
                <Input
                  id="batch_year"
                  type="number"
                  value={student.batch_year}
                  onChange={(e) => setStudent({ ...student, batch_year: e.target.value })}
                  placeholder="2025"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="current_year">Current Year</Label>
                <Select
                  value={student.current_year}
                  onValueChange={(value) => setStudent({ ...student, current_year: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1st Year</SelectItem>
                    <SelectItem value="2">2nd Year</SelectItem>
                    <SelectItem value="3">3rd Year</SelectItem>
                    <SelectItem value="4">4th Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="cgpa">CGPA</Label>
                <Input
                  id="cgpa"
                  type="number"
                  step="0.01"
                  max="10"
                  value={student.cgpa}
                  onChange={(e) => setStudent({ ...student, cgpa: e.target.value })}
                  placeholder="8.5"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="backlogs">Backlogs</Label>
                <Input
                  id="backlogs"
                  type="number"
                  min="0"
                  value={student.backlogs}
                  onChange={(e) => setStudent({ ...student, backlogs: e.target.value })}
                  placeholder="0"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Career Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>Career Preferences</CardTitle>
            <CardDescription>Your career interests and goals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="career_interest">Career Interest</Label>
              <Input
                id="career_interest"
                value={student.career_interest}
                onChange={(e) => setStudent({ ...student, career_interest: e.target.value })}
                placeholder="e.g., Full Stack Development, Data Science, Machine Learning"
              />
            </div>
          </CardContent>
        </Card>

        {/* Social Links */}
        <Card>
          <CardHeader>
            <CardTitle>Social Links</CardTitle>
            <CardDescription>Your professional profiles and portfolio</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="linkedin_url">LinkedIn URL</Label>
              <Input
                id="linkedin_url"
                type="url"
                value={student.linkedin_url}
                onChange={(e) => setStudent({ ...student, linkedin_url: e.target.value })}
                placeholder="https://linkedin.com/in/yourprofile"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="github_url">GitHub URL</Label>
              <Input
                id="github_url"
                type="url"
                value={student.github_url}
                onChange={(e) => setStudent({ ...student, github_url: e.target.value })}
                placeholder="https://github.com/yourusername"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="portfolio_url">Portfolio URL</Label>
              <Input
                id="portfolio_url"
                type="url"
                value={student.portfolio_url}
                onChange={(e) => setStudent({ ...student, portfolio_url: e.target.value })}
                placeholder="https://yourportfolio.com"
              />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
