"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Search, Users, Download } from "lucide-react"

interface Student {
  id: string
  roll_number: string | null
  department: string | null
  batch_year: number | null
  cgpa: number | null
  backlogs: number
  profiles: {
    full_name: string | null
    email: string
  }
}

const departments = [
  "All Departments",
  "Computer Science",
  "Information Technology",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
]

export default function AdminStudentsPage() {
  const [loading, setLoading] = useState(true)
  const [students, setStudents] = useState<Student[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState("All Departments")
  const [cgpaFilter, setCgpaFilter] = useState("")

  useEffect(() => {
    async function loadStudents() {
      const supabase = createClient()
      const { data } = await supabase
        .from("students")
        .select(`
          *,
          profiles (full_name, email)
        `)
        .order("created_at", { ascending: false })

      setStudents(data || [])
      setLoading(false)
    }

    loadStudents()
  }, [])

  const filteredStudents = students.filter((student) => {
    const matchesSearch = 
      student.profiles?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.profiles?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.roll_number?.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesDepartment = 
      departmentFilter === "All Departments" || student.department === departmentFilter
    
    const matchesCgpa = 
      !cgpaFilter || (student.cgpa && student.cgpa >= parseFloat(cgpaFilter))

    return matchesSearch && matchesDepartment && matchesCgpa
  })

  const exportToCSV = () => {
    const headers = ["Name", "Email", "Roll Number", "Department", "Batch Year", "CGPA", "Backlogs"]
    const rows = filteredStudents.map((s) => [
      s.profiles?.full_name || "",
      s.profiles?.email || "",
      s.roll_number || "",
      s.department || "",
      s.batch_year?.toString() || "",
      s.cgpa?.toString() || "",
      s.backlogs.toString(),
    ])
    
    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "students.csv"
    a.click()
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
            <h1 className="text-lg font-semibold">Students</h1>
            <p className="text-sm text-muted-foreground">{filteredStudents.length} students found</p>
          </div>
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6 space-y-6">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, or roll number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((dept) => (
                <SelectItem key={dept} value={dept}>{dept}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Min CGPA:</span>
            <Input
              type="number"
              step="0.1"
              max="10"
              className="w-20"
              value={cgpaFilter}
              onChange={(e) => setCgpaFilter(e.target.value)}
              placeholder="0"
            />
          </div>
        </div>

        {filteredStudents.length > 0 ? (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Roll Number</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Batch</TableHead>
                  <TableHead>CGPA</TableHead>
                  <TableHead>Backlogs</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">
                      {student.profiles?.full_name || "-"}
                    </TableCell>
                    <TableCell>{student.profiles?.email}</TableCell>
                    <TableCell>{student.roll_number || "-"}</TableCell>
                    <TableCell>
                      {student.department ? (
                        <Badge variant="secondary">{student.department}</Badge>
                      ) : "-"}
                    </TableCell>
                    <TableCell>{student.batch_year || "-"}</TableCell>
                    <TableCell>
                      {student.cgpa ? (
                        <Badge variant={student.cgpa >= 7 ? "default" : "secondary"}>
                          {student.cgpa.toFixed(2)}
                        </Badge>
                      ) : "-"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={student.backlogs === 0 ? "default" : "destructive"}>
                        {student.backlogs}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        ) : (
          <Card className="max-w-md mx-auto">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-muted-foreground" />
              </div>
              <CardTitle className="mb-2">No students found</CardTitle>
              <CardDescription className="text-center">
                {searchQuery || departmentFilter !== "All Departments" || cgpaFilter
                  ? "Try adjusting your filters"
                  : "Students will appear here once they register"}
              </CardDescription>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
