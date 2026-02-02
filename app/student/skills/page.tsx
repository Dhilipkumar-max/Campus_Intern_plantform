"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Loader2, Plus, Trash2, Wrench } from "lucide-react"

interface Skill {
  id: string
  name: string
  level: string
}

export default function SkillsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [skills, setSkills] = useState<Skill[]>([])
  const [studentId, setStudentId] = useState<string | null>(null)
  const [newSkill, setNewSkill] = useState({ name: "", level: "intermediate" })
  const [dialogOpen, setDialogOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function loadSkills() {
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
        const { data: skillsData } = await supabase
          .from("skills")
          .select("*")
          .eq("student_id", student.id)
          .order("created_at", { ascending: false })

        setSkills(skillsData || [])
      }

      setLoading(false)
    }

    loadSkills()
  }, [router])

  const handleAddSkill = async () => {
    if (!newSkill.name || !studentId) return
    setSaving(true)

    const supabase = createClient()
    const { data, error } = await supabase
      .from("skills")
      .insert({
        student_id: studentId,
        name: newSkill.name,
        level: newSkill.level,
      })
      .select()
      .single()

    if (!error && data) {
      setSkills([data, ...skills])
      setNewSkill({ name: "", level: "intermediate" })
      setDialogOpen(false)
    }

    setSaving(false)
  }

  const handleDeleteSkill = async (id: string) => {
    const supabase = createClient()
    const { error } = await supabase
      .from("skills")
      .delete()
      .eq("id", id)

    if (!error) {
      setSkills(skills.filter((s) => s.id !== id))
    }
  }

  const getLevelBadge = (level: string) => {
    switch (level) {
      case "beginner":
        return <Badge variant="outline">Beginner</Badge>
      case "intermediate":
        return <Badge variant="secondary">Intermediate</Badge>
      case "advanced":
        return <Badge className="bg-primary">Advanced</Badge>
      case "expert":
        return <Badge className="bg-green-600 text-white">Expert</Badge>
      default:
        return <Badge variant="outline">{level}</Badge>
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
            <h1 className="text-lg font-semibold">Skills</h1>
            <p className="text-sm text-muted-foreground">Manage your technical and soft skills</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Skill
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Skill</DialogTitle>
                <DialogDescription>Add a new skill to your profile</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="skill_name">Skill Name</Label>
                  <Input
                    id="skill_name"
                    value={newSkill.name}
                    onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                    placeholder="e.g., React, Python, Communication"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="skill_level">Proficiency Level</Label>
                  <Select
                    value={newSkill.level}
                    onValueChange={(value) => setNewSkill({ ...newSkill, level: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                      <SelectItem value="expert">Expert</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAddSkill} disabled={saving || !newSkill.name}>
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Add Skill
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <main className="flex-1 p-6">
        {skills.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {skills.map((skill) => (
              <Card key={skill.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{skill.name}</CardTitle>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteSkill(skill.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {getLevelBadge(skill.level)}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="max-w-md mx-auto">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Wrench className="w-8 h-8 text-muted-foreground" />
              </div>
              <CardTitle className="mb-2">No skills added yet</CardTitle>
              <CardDescription className="text-center mb-4">
                Add your technical and soft skills to improve your profile visibility
              </CardDescription>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Skill
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
