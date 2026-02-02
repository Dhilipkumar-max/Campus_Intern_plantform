"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Loader2, Plus, Search, MoreHorizontal, TrendingUp, Pencil, Trash2 } from "lucide-react"

interface Internship {
  id: string
  company_name: string
  title: string
  location: string | null
  duration: string | null
  stipend: string | null
  status: string
  application_deadline: string | null
  created_at: string
}

export default function AdminInternshipsPage() {
  const [loading, setLoading] = useState(true)
  const [internships, setInternships] = useState<Internship[]>([])
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    async function loadInternships() {
      const supabase = createClient()
      const { data } = await supabase
        .from("internships")
        .select("*")
        .order("created_at", { ascending: false })

      setInternships(data || [])
      setLoading(false)
    }

    loadInternships()
  }, [])

  const handleDelete = async (id: string) => {
    const supabase = createClient()
    await supabase.from("internships").delete().eq("id", id)
    setInternships(internships.filter((i) => i.id !== id))
  }

  const handleStatusChange = async (id: string, status: string) => {
    const supabase = createClient()
    await supabase.from("internships").update({ status }).eq("id", id)
    setInternships(internships.map((i) => i.id === id ? { ...i, status } : i))
  }

  const filteredInternships = internships.filter((internship) =>
    internship.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    internship.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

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
            <h1 className="text-lg font-semibold">Internships</h1>
            <p className="text-sm text-muted-foreground">Manage internship opportunities</p>
          </div>
          <Button asChild>
            <Link href="/admin/internships/new">
              <Plus className="w-4 h-4 mr-2" />
              Create Internship
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search internships..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {filteredInternships.length > 0 ? (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Stipend</TableHead>
                  <TableHead>Deadline</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[70px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInternships.map((internship) => (
                  <TableRow key={internship.id}>
                    <TableCell className="font-medium">{internship.company_name}</TableCell>
                    <TableCell>{internship.title}</TableCell>
                    <TableCell>{internship.duration || "-"}</TableCell>
                    <TableCell>{internship.stipend || "-"}</TableCell>
                    <TableCell>
                      {internship.application_deadline
                        ? new Date(internship.application_deadline).toLocaleDateString()
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={internship.status === "active" ? "default" : "secondary"}
                        className={internship.status === "active" ? "bg-green-600" : ""}
                      >
                        {internship.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/admin/internships/${internship.id}/edit`}>
                              <Pencil className="w-4 h-4 mr-2" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          {internship.status === "active" ? (
                            <DropdownMenuItem onClick={() => handleStatusChange(internship.id, "closed")}>
                              Close Internship
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => handleStatusChange(internship.id, "active")}>
                              Reopen Internship
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDelete(internship.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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
                <TrendingUp className="w-8 h-8 text-muted-foreground" />
              </div>
              <CardTitle className="mb-2">No internships</CardTitle>
              <CardDescription className="text-center mb-4">
                Create your first internship listing to get started
              </CardDescription>
              <Button asChild>
                <Link href="/admin/internships/new">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Internship
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
