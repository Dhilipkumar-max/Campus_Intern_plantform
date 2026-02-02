"use client"

import React from "react"

import { useState } from "react"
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
import { Loader2, ArrowLeft, AlertCircle } from "lucide-react"
import Link from "next/link"

const departments = [
  "Computer Science",
  "Information Technology",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
]

export default function NewPlacementPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    company_name: "",
    job_title: "",
    description: "",
    location: "",
    package_lpa: "",
    job_type: "full-time",
    domain: "",
    required_skills: "",
    min_cgpa: "",
    eligible_departments: [] as string[],
    eligible_batches: "",
    max_backlogs: "0",
    rounds: "",
    application_deadline: "",
    drive_date: "",
  })
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setError("You must be logged in")
      setLoading(false)
      return
    }

    const { error: insertError } = await supabase.from("placement_drives").insert({
      company_name: formData.company_name,
      job_title: formData.job_title,
      description: formData.description || null,
      location: formData.location || null,
      package_lpa: formData.package_lpa ? parseFloat(formData.package_lpa) : null,
      job_type: formData.job_type,
      domain: formData.domain || null,
      required_skills: formData.required_skills ? formData.required_skills.split(",").map(s => s.trim()) : null,
      min_cgpa: formData.min_cgpa ? parseFloat(formData.min_cgpa) : null,
      eligible_departments: formData.eligible_departments.length > 0 ? formData.eligible_departments : null,
      eligible_batches: formData.eligible_batches ? formData.eligible_batches.split(",").map(b => parseInt(b.trim())) : null,
      max_backlogs: formData.max_backlogs ? parseInt(formData.max_backlogs) : 0,
      rounds: formData.rounds ? formData.rounds.split(",").map(r => r.trim()) : null,
      application_deadline: formData.application_deadline || null,
      drive_date: formData.drive_date || null,
      status: "active",
      created_by: user.id,
    })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    router.push("/admin/placements")
  }

  const toggleDepartment = (dept: string) => {
    setFormData((prev) => ({
      ...prev,
      eligible_departments: prev.eligible_departments.includes(dept)
        ? prev.eligible_departments.filter((d) => d !== dept)
        : [...prev.eligible_departments, dept],
    }))
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="flex items-center gap-4 px-6 h-16">
          <SidebarTrigger />
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/placements">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Create Placement Drive</h1>
            <p className="text-sm text-muted-foreground">Add a new placement opportunity</p>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Company Details</CardTitle>
              <CardDescription>Basic information about the company</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="company_name">Company Name *</Label>
                  <Input
                    id="company_name"
                    value={formData.company_name}
                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                    placeholder="e.g., Google"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="job_title">Job Title *</Label>
                  <Input
                    id="job_title"
                    value={formData.job_title}
                    onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
                    placeholder="e.g., Software Engineer"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Job Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the role and responsibilities..."
                  rows={4}
                />
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g., Bangalore"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="package_lpa">Package (LPA)</Label>
                  <Input
                    id="package_lpa"
                    type="number"
                    step="0.1"
                    value={formData.package_lpa}
                    onChange={(e) => setFormData({ ...formData, package_lpa: e.target.value })}
                    placeholder="e.g., 12.5"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="job_type">Job Type</Label>
                  <Select
                    value={formData.job_type}
                    onValueChange={(value) => setFormData({ ...formData, job_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full-time">Full Time</SelectItem>
                      <SelectItem value="contract">Contract</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Requirements</CardTitle>
              <CardDescription>Skills and qualifications required</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="domain">Domain</Label>
                  <Input
                    id="domain"
                    value={formData.domain}
                    onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                    placeholder="e.g., Software Development"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="required_skills">Required Skills (comma separated)</Label>
                  <Input
                    id="required_skills"
                    value={formData.required_skills}
                    onChange={(e) => setFormData({ ...formData, required_skills: e.target.value })}
                    placeholder="e.g., Java, Python, SQL"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="rounds">Selection Rounds (comma separated)</Label>
                <Input
                  id="rounds"
                  value={formData.rounds}
                  onChange={(e) => setFormData({ ...formData, rounds: e.target.value })}
                  placeholder="e.g., Online Test, Technical Interview, HR Interview"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Eligibility Criteria</CardTitle>
              <CardDescription>Define who can apply</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="min_cgpa">Minimum CGPA</Label>
                  <Input
                    id="min_cgpa"
                    type="number"
                    step="0.1"
                    max="10"
                    value={formData.min_cgpa}
                    onChange={(e) => setFormData({ ...formData, min_cgpa: e.target.value })}
                    placeholder="e.g., 7.0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max_backlogs">Max Backlogs Allowed</Label>
                  <Input
                    id="max_backlogs"
                    type="number"
                    min="0"
                    value={formData.max_backlogs}
                    onChange={(e) => setFormData({ ...formData, max_backlogs: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="eligible_batches">Eligible Batches (comma separated)</Label>
                  <Input
                    id="eligible_batches"
                    value={formData.eligible_batches}
                    onChange={(e) => setFormData({ ...formData, eligible_batches: e.target.value })}
                    placeholder="e.g., 2025, 2026"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Eligible Departments</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {departments.map((dept) => (
                    <Button
                      key={dept}
                      type="button"
                      variant={formData.eligible_departments.includes(dept) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleDepartment(dept)}
                    >
                      {dept}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Schedule</CardTitle>
              <CardDescription>Important dates for this drive</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="application_deadline">Application Deadline</Label>
                  <Input
                    id="application_deadline"
                    type="date"
                    value={formData.application_deadline}
                    onChange={(e) => setFormData({ ...formData, application_deadline: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="drive_date">Drive Date</Label>
                  <Input
                    id="drive_date"
                    type="date"
                    value={formData.drive_date}
                    onChange={(e) => setFormData({ ...formData, drive_date: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Drive"
              )}
            </Button>
          </div>
        </form>
      </main>
    </div>
  )
}
