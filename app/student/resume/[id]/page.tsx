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
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Loader2, ArrowLeft, Plus, Trash2, Sparkles, CheckCircle, AlertCircle, Lightbulb, Upload } from "lucide-react"
import Link from "next/link"

interface ResumeData {
    title: string
    target_role: string
    summary: string
    skills: string[]
    education: { degree: string; institution: string; year: string; gpa: string }[]
    experience: { title: string; company: string; duration: string; description: string }[]
    projects: { title: string; description: string; technologies: string }[]
    certifications: { name: string; issuer: string; date: string }[]
}

interface AIAnalysis {
    ats_score: number
    overall_assessment: string
    strengths: string[]
    weaknesses: string[]
    skill_gaps: string[]
    keyword_suggestions: string[]
    formatting_issues: string[]
    content_improvements: { section: string; suggestion: string }[]
    action_verbs: string[]
    grammar_issues: string[]
}

export default function EditResumePage({ params }: { params: { id: string } }) {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [analyzing, setAnalyzing] = useState(false)
    const [importing, setImporting] = useState(false)
    const [studentId, setStudentId] = useState<string | null>(null)
    const [analysis, setAnalysis] = useState<AIAnalysis | null>(null)
    const [activeTab, setActiveTab] = useState("basics")
    const [resume, setResume] = useState<ResumeData>({
        title: "",
        target_role: "",
        summary: "",
        skills: [],
        education: [],
        experience: [],
        projects: [],
        certifications: [],
    })
    const [newSkill, setNewSkill] = useState("")
    const router = useRouter()

    useEffect(() => {
        async function loadResume() {
            const supabase = createClient()
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) {
                router.push("/auth/login")
                return
            }

            setStudentId(user.id) // Using user.id as student identifier for simplicity in fetches if needed, but primarily we need auth

            // Fetch specific resume by ID
            const { data: existingResume, error } = await supabase
                .from("resumes")
                .select("*")
                .eq("id", params.id)
                .single()

            if (error || !existingResume) {
                console.error("Error fetching resume:", error)
                router.push("/student/resume")
                return
            }

            setResume({
                title: existingResume.title,
                target_role: existingResume.target_role || "",
                summary: existingResume.summary || "",
                skills: existingResume.skills || [],
                education: existingResume.education || [],
                experience: existingResume.experience || [],
                projects: existingResume.projects || [],
                certifications: existingResume.certifications || [],
            })

            if (existingResume.ai_feedback) {
                setAnalysis(existingResume.ai_feedback)
            }

            setLoading(false)
        }

        loadResume()
    }, [params.id, router])

    const handleAnalyze = async () => {
        setAnalyzing(true)
        try {
            const response = await fetch("/api/resume/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ resume, targetRole: resume.target_role }),
            })
            const data = await response.json()
            if (data.analysis) {
                setAnalysis(data.analysis)
            } else if (data.error) {
                console.error("Analysis error:", data.error, data.details)
                alert(`Analysis failed: ${data.error}${data.details ? '\n' + data.details : ''}`)
            }
        } catch (error) {
            console.error("Analysis failed:", error)
            alert(`Analysis failed: ${error instanceof Error ? error.message : String(error)}`)
        }
        setAnalyzing(false)
    }

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setImporting(true)

        // Simulate parsing delay
        await new Promise(resolve => setTimeout(resolve, 1500))

        // Dummy parsed data
        const dummyParsedData: ResumeData = {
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

        setResume(dummyParsedData)
        setImporting(false)

        // Trigger analysis immediately after import
        setTimeout(() => {
            setAnalyzing(true)
            fetch("/api/resume/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ resume: dummyParsedData, targetRole: dummyParsedData.target_role }),
            })
                .then(res => res.json())
                .then(data => {
                    if (data.analysis) {
                        setAnalysis(data.analysis)
                    }
                })
                .catch(err => console.error("Analysis failed:", err))
                .finally(() => setAnalyzing(false))
        }, 100)

    }

    const handleSave = async () => {
        if (!resume.title) return
        setSaving(true)

        const supabase = createClient()
        const { error } = await supabase
            .from("resumes")
            .update({
                title: resume.title,
                target_role: resume.target_role || null,
                summary: resume.summary || null,
                skills: resume.skills,
                education: resume.education,
                experience: resume.experience,
                projects: resume.projects,
                certifications: resume.certifications,
                ats_score: analysis?.ats_score || null,
                ai_feedback: analysis || null,
                updated_at: new Date().toISOString(),
            })
            .eq("id", params.id)

        if (!error) {
            router.push("/student/resume")
        } else {
            console.error("Error updating resume:", error)
        }
        setSaving(false)
    }

    const addSkill = () => {
        if (newSkill && !resume.skills.includes(newSkill)) {
            setResume({ ...resume, skills: [...resume.skills, newSkill] })
            setNewSkill("")
        }
    }

    const removeSkill = (skill: string) => {
        setResume({ ...resume, skills: resume.skills.filter((s) => s !== skill) })
    }

    const addEducation = () => {
        setResume({
            ...resume,
            education: [...resume.education, { degree: "", institution: "", year: "", gpa: "" }],
        })
    }

    const addExperience = () => {
        setResume({
            ...resume,
            experience: [...resume.experience, { title: "", company: "", duration: "", description: "" }],
        })
    }

    const addProject = () => {
        setResume({
            ...resume,
            projects: [...resume.projects, { title: "", description: "", technologies: "" }],
        })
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
                    <Button variant="ghost" size="icon" asChild>
                        <Link href="/student/resume">
                            <ArrowLeft className="w-4 h-4" />
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-lg font-semibold">Edit Resume</h1>
                        <p className="text-sm text-muted-foreground">Update your resume and analysis</p>
                    </div>
                    <Button variant="outline" onClick={handleAnalyze} disabled={analyzing}>
                        {analyzing ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                            <Sparkles className="w-4 h-4 mr-2" />
                        )}
                        Analyze
                    </Button>
                    <div className="relative">
                        <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            onChange={handleFileUpload}
                            disabled={importing}
                        />
                        <Button variant="outline" disabled={importing}>
                            {importing ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Upload className="w-4 h-4 mr-2" />
                            )}
                            Import Resume
                        </Button>
                    </div>
                    <Button onClick={handleSave} disabled={saving || !resume.title}>
                        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        Save Changes
                    </Button>
                </div>
            </header>

            <main className="flex-1 p-6">
                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Resume Builder */}
                    <div className="lg:col-span-2 space-y-6">
                        <Tabs value={activeTab} onValueChange={setActiveTab}>
                            <TabsList className="grid grid-cols-5 w-full">
                                <TabsTrigger value="basics">Basics</TabsTrigger>
                                <TabsTrigger value="skills">Skills</TabsTrigger>
                                <TabsTrigger value="education">Education</TabsTrigger>
                                <TabsTrigger value="experience">Experience</TabsTrigger>
                                <TabsTrigger value="projects">Projects</TabsTrigger>
                            </TabsList>

                            <TabsContent value="basics" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Basic Information</CardTitle>
                                        <CardDescription>Resume title and target role</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="title">Resume Title *</Label>
                                            <Input
                                                id="title"
                                                value={resume.title}
                                                onChange={(e) => setResume({ ...resume, title: e.target.value })}
                                                placeholder="e.g., Software Engineer Resume"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="target_role">Target Role</Label>
                                            <Input
                                                id="target_role"
                                                value={resume.target_role}
                                                onChange={(e) => setResume({ ...resume, target_role: e.target.value })}
                                                placeholder="e.g., Full Stack Developer"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="summary">Professional Summary</Label>
                                            <Textarea
                                                id="summary"
                                                value={resume.summary}
                                                onChange={(e) => setResume({ ...resume, summary: e.target.value })}
                                                placeholder="Brief overview of your professional background..."
                                                rows={4}
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="skills" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Skills</CardTitle>
                                        <CardDescription>Add your technical and soft skills</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex gap-2">
                                            <Input
                                                value={newSkill}
                                                onChange={(e) => setNewSkill(e.target.value)}
                                                placeholder="Add a skill..."
                                                onKeyDown={(e) => e.key === "Enter" && addSkill()}
                                            />
                                            <Button onClick={addSkill}>
                                                <Plus className="w-4 h-4" />
                                            </Button>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {resume.skills.map((skill) => (
                                                <Badge key={skill} variant="secondary" className="px-3 py-1">
                                                    {skill}
                                                    <button
                                                        onClick={() => removeSkill(skill)}
                                                        className="ml-2 hover:text-destructive"
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                </Badge>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="education" className="space-y-4">
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between">
                                        <div>
                                            <CardTitle>Education</CardTitle>
                                            <CardDescription>Your academic background</CardDescription>
                                        </div>
                                        <Button onClick={addEducation} size="sm">
                                            <Plus className="w-4 h-4 mr-2" />
                                            Add
                                        </Button>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {resume.education.map((edu, idx) => (
                                            <div key={idx} className="p-4 border rounded-lg space-y-3">
                                                <div className="flex justify-between items-start">
                                                    <Label>Education {idx + 1}</Label>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8"
                                                        onClick={() => setResume({
                                                            ...resume,
                                                            education: resume.education.filter((_, i) => i !== idx)
                                                        })}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                                <div className="grid md:grid-cols-2 gap-3">
                                                    <Input
                                                        placeholder="Degree"
                                                        value={edu.degree}
                                                        onChange={(e) => {
                                                            const newEdu = [...resume.education]
                                                            newEdu[idx].degree = e.target.value
                                                            setResume({ ...resume, education: newEdu })
                                                        }}
                                                    />
                                                    <Input
                                                        placeholder="Institution"
                                                        value={edu.institution}
                                                        onChange={(e) => {
                                                            const newEdu = [...resume.education]
                                                            newEdu[idx].institution = e.target.value
                                                            setResume({ ...resume, education: newEdu })
                                                        }}
                                                    />
                                                    <Input
                                                        placeholder="Year"
                                                        value={edu.year}
                                                        onChange={(e) => {
                                                            const newEdu = [...resume.education]
                                                            newEdu[idx].year = e.target.value
                                                            setResume({ ...resume, education: newEdu })
                                                        }}
                                                    />
                                                    <Input
                                                        placeholder="GPA/CGPA"
                                                        value={edu.gpa}
                                                        onChange={(e) => {
                                                            const newEdu = [...resume.education]
                                                            newEdu[idx].gpa = e.target.value
                                                            setResume({ ...resume, education: newEdu })
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="experience" className="space-y-4">
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between">
                                        <div>
                                            <CardTitle>Experience</CardTitle>
                                            <CardDescription>Work and internship experience</CardDescription>
                                        </div>
                                        <Button onClick={addExperience} size="sm">
                                            <Plus className="w-4 h-4 mr-2" />
                                            Add
                                        </Button>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {resume.experience.map((exp, idx) => (
                                            <div key={idx} className="p-4 border rounded-lg space-y-3">
                                                <div className="flex justify-between items-start">
                                                    <Label>Experience {idx + 1}</Label>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8"
                                                        onClick={() => setResume({
                                                            ...resume,
                                                            experience: resume.experience.filter((_, i) => i !== idx)
                                                        })}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                                <div className="grid md:grid-cols-2 gap-3">
                                                    <Input
                                                        placeholder="Job Title"
                                                        value={exp.title}
                                                        onChange={(e) => {
                                                            const newExp = [...resume.experience]
                                                            newExp[idx].title = e.target.value
                                                            setResume({ ...resume, experience: newExp })
                                                        }}
                                                    />
                                                    <Input
                                                        placeholder="Company"
                                                        value={exp.company}
                                                        onChange={(e) => {
                                                            const newExp = [...resume.experience]
                                                            newExp[idx].company = e.target.value
                                                            setResume({ ...resume, experience: newExp })
                                                        }}
                                                    />
                                                </div>
                                                <Input
                                                    placeholder="Duration (e.g., Jan 2024 - Present)"
                                                    value={exp.duration}
                                                    onChange={(e) => {
                                                        const newExp = [...resume.experience]
                                                        newExp[idx].duration = e.target.value
                                                        setResume({ ...resume, experience: newExp })
                                                    }}
                                                />
                                                <Textarea
                                                    placeholder="Describe your responsibilities and achievements..."
                                                    value={exp.description}
                                                    onChange={(e) => {
                                                        const newExp = [...resume.experience]
                                                        newExp[idx].description = e.target.value
                                                        setResume({ ...resume, experience: newExp })
                                                    }}
                                                    rows={3}
                                                />
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="projects" className="space-y-4">
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between">
                                        <div>
                                            <CardTitle>Projects</CardTitle>
                                            <CardDescription>Showcase your work</CardDescription>
                                        </div>
                                        <Button onClick={addProject} size="sm">
                                            <Plus className="w-4 h-4 mr-2" />
                                            Add
                                        </Button>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {resume.projects.map((proj, idx) => (
                                            <div key={idx} className="p-4 border rounded-lg space-y-3">
                                                <div className="flex justify-between items-start">
                                                    <Label>Project {idx + 1}</Label>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8"
                                                        onClick={() => setResume({
                                                            ...resume,
                                                            projects: resume.projects.filter((_, i) => i !== idx)
                                                        })}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                                <Input
                                                    placeholder="Project Title"
                                                    value={proj.title}
                                                    onChange={(e) => {
                                                        const newProj = [...resume.projects]
                                                        newProj[idx].title = e.target.value
                                                        setResume({ ...resume, projects: newProj })
                                                    }}
                                                />
                                                <Input
                                                    placeholder="Technologies Used"
                                                    value={proj.technologies}
                                                    onChange={(e) => {
                                                        const newProj = [...resume.projects]
                                                        newProj[idx].technologies = e.target.value
                                                        setResume({ ...resume, projects: newProj })
                                                    }}
                                                />
                                                <Textarea
                                                    placeholder="Project description..."
                                                    value={proj.description}
                                                    onChange={(e) => {
                                                        const newProj = [...resume.projects]
                                                        newProj[idx].description = e.target.value
                                                        setResume({ ...resume, projects: newProj })
                                                    }}
                                                    rows={3}
                                                />
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* AI Analysis Panel */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-primary" />
                                    AI Analysis
                                </CardTitle>
                                <CardDescription>
                                    Get AI-powered feedback on your resume
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {analysis ? (
                                    <ScrollArea className="h-[600px] pr-4">
                                        <div className="space-y-6">
                                            {/* ATS Score */}
                                            <div className="text-center p-4 bg-muted rounded-lg">
                                                <p className="text-sm text-muted-foreground mb-2">ATS Score</p>
                                                <p className={`text-4xl font-bold ${analysis.ats_score >= 80 ? "text-green-600" :
                                                        analysis.ats_score >= 60 ? "text-yellow-600" :
                                                            "text-red-600"
                                                    }`}>
                                                    {analysis.ats_score}%
                                                </p>
                                                <Progress value={analysis.ats_score} className="mt-2" />
                                            </div>

                                            {/* Assessment */}
                                            <div>
                                                <p className="text-sm font-medium mb-2">Overall Assessment</p>
                                                <p className="text-sm text-muted-foreground">{analysis.overall_assessment}</p>
                                            </div>

                                            {/* Strengths */}
                                            <div>
                                                <p className="text-sm font-medium mb-2 flex items-center gap-2">
                                                    <CheckCircle className="w-4 h-4 text-green-600" />
                                                    Strengths
                                                </p>
                                                <ul className="space-y-1">
                                                    {analysis.strengths.map((s, i) => (
                                                        <li key={i} className="text-sm text-muted-foreground">- {s}</li>
                                                    ))}
                                                </ul>
                                            </div>

                                            {/* Weaknesses */}
                                            <div>
                                                <p className="text-sm font-medium mb-2 flex items-center gap-2">
                                                    <AlertCircle className="w-4 h-4 text-red-600" />
                                                    Areas to Improve
                                                </p>
                                                <ul className="space-y-1">
                                                    {analysis.weaknesses.map((w, i) => (
                                                        <li key={i} className="text-sm text-muted-foreground">- {w}</li>
                                                    ))}
                                                </ul>
                                            </div>

                                            {/* Skill Gaps */}
                                            {analysis.skill_gaps.length > 0 && (
                                                <div>
                                                    <p className="text-sm font-medium mb-2">Skill Gaps</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {analysis.skill_gaps.map((skill, i) => (
                                                            <Badge key={i} variant="outline">{skill}</Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Keywords */}
                                            {analysis.keyword_suggestions.length > 0 && (
                                                <div>
                                                    <p className="text-sm font-medium mb-2 flex items-center gap-2">
                                                        <Lightbulb className="w-4 h-4 text-yellow-600" />
                                                        Suggested Keywords
                                                    </p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {analysis.keyword_suggestions.map((kw, i) => (
                                                            <Badge key={i} variant="secondary">{kw}</Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Action Verbs */}
                                            {analysis.action_verbs.length > 0 && (
                                                <div>
                                                    <p className="text-sm font-medium mb-2">Recommended Action Verbs</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {analysis.action_verbs.map((verb, i) => (
                                                            <Badge key={i} variant="outline" className="text-primary">{verb}</Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </ScrollArea>
                                ) : (
                                    <div className="text-center py-8">
                                        <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-sm text-muted-foreground mb-4">
                                            Click &quot;Analyze&quot; to get AI-powered feedback on your resume
                                        </p>
                                        <Button onClick={handleAnalyze} disabled={analyzing}>
                                            {analyzing ? (
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            ) : (
                                                <Sparkles className="w-4 h-4 mr-2" />
                                            )}
                                            Analyze Resume
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    )
}
