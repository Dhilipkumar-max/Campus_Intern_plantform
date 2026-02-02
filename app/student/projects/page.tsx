"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Loader2, Plus, Trash2, FolderKanban, ExternalLink, Github } from "lucide-react"

interface Project {
  id: string
  title: string
  description: string | null
  tech_stack: string[] | null
  start_date: string | null
  end_date: string | null
  project_url: string | null
  github_url: string | null
}

export default function ProjectsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [studentId, setStudentId] = useState<string | null>(null)
  const [newProject, setNewProject] = useState({
    title: "",
    description: "",
    tech_stack: "",
    start_date: "",
    end_date: "",
    project_url: "",
    github_url: "",
  })
  const [dialogOpen, setDialogOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function loadProjects() {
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
        const { data: projectsData } = await supabase
          .from("projects")
          .select("*")
          .eq("student_id", student.id)
          .order("created_at", { ascending: false })

        setProjects(projectsData || [])
      }

      setLoading(false)
    }

    loadProjects()
  }, [router])

  const handleAddProject = async () => {
    if (!newProject.title || !studentId) return
    setSaving(true)

    const supabase = createClient()
    const { data, error } = await supabase
      .from("projects")
      .insert({
        student_id: studentId,
        title: newProject.title,
        description: newProject.description || null,
        tech_stack: newProject.tech_stack ? newProject.tech_stack.split(",").map(s => s.trim()) : null,
        start_date: newProject.start_date || null,
        end_date: newProject.end_date || null,
        project_url: newProject.project_url || null,
        github_url: newProject.github_url || null,
      })
      .select()
      .single()

    if (!error && data) {
      setProjects([data, ...projects])
      setNewProject({
        title: "",
        description: "",
        tech_stack: "",
        start_date: "",
        end_date: "",
        project_url: "",
        github_url: "",
      })
      setDialogOpen(false)
    }

    setSaving(false)
  }

  const handleDeleteProject = async (id: string) => {
    const supabase = createClient()
    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", id)

    if (!error) {
      setProjects(projects.filter((p) => p.id !== id))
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
            <h1 className="text-lg font-semibold">Projects</h1>
            <p className="text-sm text-muted-foreground">Showcase your work and achievements</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Project
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add New Project</DialogTitle>
                <DialogDescription>Add a project to showcase your skills</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                <div className="space-y-2">
                  <Label htmlFor="title">Project Title *</Label>
                  <Input
                    id="title"
                    value={newProject.title}
                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    placeholder="e.g., E-commerce Website"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    placeholder="Describe your project..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tech_stack">Tech Stack (comma separated)</Label>
                  <Input
                    id="tech_stack"
                    value={newProject.tech_stack}
                    onChange={(e) => setNewProject({ ...newProject, tech_stack: e.target.value })}
                    placeholder="React, Node.js, MongoDB"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start_date">Start Date</Label>
                    <Input
                      id="start_date"
                      type="date"
                      value={newProject.start_date}
                      onChange={(e) => setNewProject({ ...newProject, start_date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end_date">End Date</Label>
                    <Input
                      id="end_date"
                      type="date"
                      value={newProject.end_date}
                      onChange={(e) => setNewProject({ ...newProject, end_date: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="project_url">Live Demo URL</Label>
                  <Input
                    id="project_url"
                    type="url"
                    value={newProject.project_url}
                    onChange={(e) => setNewProject({ ...newProject, project_url: e.target.value })}
                    placeholder="https://myproject.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="github_url">GitHub URL</Label>
                  <Input
                    id="github_url"
                    type="url"
                    value={newProject.github_url}
                    onChange={(e) => setNewProject({ ...newProject, github_url: e.target.value })}
                    placeholder="https://github.com/user/repo"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAddProject} disabled={saving || !newProject.title}>
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Add Project
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <main className="flex-1 p-6">
        {projects.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6">
            {projects.map((project) => (
              <Card key={project.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{project.title}</CardTitle>
                      {project.start_date && (
                        <CardDescription>
                          {new Date(project.start_date).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                          {project.end_date && ` - ${new Date(project.end_date).toLocaleDateString("en-US", { month: "short", year: "numeric" })}`}
                        </CardDescription>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteProject(project.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {project.description && (
                    <p className="text-sm text-muted-foreground">{project.description}</p>
                  )}
                  {project.tech_stack && project.tech_stack.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {project.tech_stack.map((tech) => (
                        <Badge key={tech} variant="secondary">{tech}</Badge>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    {project.project_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={project.project_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-4 h-4 mr-1" />
                          Demo
                        </a>
                      </Button>
                    )}
                    {project.github_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                          <Github className="w-4 h-4 mr-1" />
                          Code
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="max-w-md mx-auto">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <FolderKanban className="w-8 h-8 text-muted-foreground" />
              </div>
              <CardTitle className="mb-2">No projects added yet</CardTitle>
              <CardDescription className="text-center mb-4">
                Showcase your projects to demonstrate your skills to recruiters
              </CardDescription>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Project
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
