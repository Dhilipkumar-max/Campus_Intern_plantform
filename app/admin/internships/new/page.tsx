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

export default function NewInternshipPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    company_name: "",
    title: "",
    description: "",
    location: "",
    duration: "",
    stipend: "",
    domain: "",
    required_skills: "",
    min_cgpa: "",
    eligible_departments: [] as string[],
    eligible_batches: "",
    max_backlogs: "0",
    application_deadline: "",
    start_date: "",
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

    const { error: insertError } = await supabase.from("internships").insert({
      company_name: formData.company_name,
      title: formData.title,
      description: formData.description || null,
      location: formData.location || null,
      duration: formData.duration || null,
      stipend: formData.stipend || null,
      domain: formData.domain || null,
      required_skills: formData.required_skills ? formData.required_skills.split(",").map(s => s.trim()) : null,
      min_cgpa: formData.min_cgpa ? parseFloat(formData.min_cgpa) : null,
      eligible_departments: formData.eligible_departments.length > 0 ? formData.eligible_departments : null,
      eligible_batches: formData.eligible_batches ? formData.eligible_batches.split(",").map(b => parseInt(b.trim())) : null,
      max_backlogs: formData.max_backlogs ? parseInt(formData.max_backlogs) : 0,
      application_deadline: formData.application_deadline || null,
      start_date: formData.start_date || null,
      status: "active",
      created_by: user.id,
    })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    router.push("/admin/internships")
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
            <Link href="/admin/internships">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Create Internship</h1>
            <p className="text-sm text-muted-foreground">Add a new internship opportunity</p>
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
              <CardDescription>Basic information about the internship</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="company_name">Company Name *</Label>
                  <Input
                    id="company_name"
                    value={formData.company_name}
                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                    placeholder="e.g., Microsoft"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Internship Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Software Engineering Intern"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the internship role and responsibilities..."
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
                    placeholder="e.g., Remote / Hyderabad"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration</Label>
                  <Input
                    id="duration"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="e.g., 3 months"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stipend">Stipend</Label>
                  <Input
                    id="stipend"
                    value={formData.stipend}
                    onChange={(e) => setFormData({ ...formData, stipend: e.target.value })}
                    placeholder="e.g., Rs. 25,000/month"
                  />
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
                    placeholder="e.g., Web Development"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="required_skills">Required Skills (comma separated)</Label>
                  <Input
                    id="required_skills"
                    value={formData.required_skills}
                    onChange={(e) => setFormData({ ...formData, required_skills: e.target.value })}
                    placeholder="e.g., React, TypeScript, Node.js"
                  />
                </div>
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
                    placeholder="e.g., 6.5"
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
              <CardDescription>Important dates</CardDescription>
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
                  <Label htmlFor="start_date">Start Date</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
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
                "Create Internship"
              )}
            </Button>
          </div>
        </form>
      </main>
    </div>
  )
}
