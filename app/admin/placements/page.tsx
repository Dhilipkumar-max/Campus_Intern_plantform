"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Loader2, Plus, Search, MoreHorizontal, Building2, Eye, Pencil, Trash2 } from "lucide-react"

interface PlacementDrive {
  id: string
  company_name: string
  job_title: string
  location: string | null
  package_lpa: number | null
  status: string
  application_deadline: string | null
  created_at: string
}

export default function AdminPlacementsPage() {
  const [loading, setLoading] = useState(true)
  const [drives, setDrives] = useState<PlacementDrive[]>([])
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    async function loadDrives() {
      const supabase = createClient()
      const { data } = await supabase
        .from("placement_drives")
        .select("*")
        .order("created_at", { ascending: false })

      setDrives(data || [])
      setLoading(false)
    }

    loadDrives()
  }, [])

  const handleDelete = async (id: string) => {
    const supabase = createClient()
    await supabase.from("placement_drives").delete().eq("id", id)
    setDrives(drives.filter((d) => d.id !== id))
  }

  const handleStatusChange = async (id: string, status: string) => {
    const supabase = createClient()
    await supabase.from("placement_drives").update({ status }).eq("id", id)
    setDrives(drives.map((d) => d.id === id ? { ...d, status } : d))
  }

  const filteredDrives = drives.filter((drive) =>
    drive.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    drive.job_title.toLowerCase().includes(searchQuery.toLowerCase())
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
            <h1 className="text-lg font-semibold">Placement Drives</h1>
            <p className="text-sm text-muted-foreground">Manage placement opportunities</p>
          </div>
          <Button asChild>
            <Link href="/admin/placements/new">
              <Plus className="w-4 h-4 mr-2" />
              Create Drive
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search drives..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {filteredDrives.length > 0 ? (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Job Title</TableHead>
                  <TableHead>Package</TableHead>
                  <TableHead>Deadline</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[70px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDrives.map((drive) => (
                  <TableRow key={drive.id}>
                    <TableCell className="font-medium">{drive.company_name}</TableCell>
                    <TableCell>{drive.job_title}</TableCell>
                    <TableCell>{drive.package_lpa ? `${drive.package_lpa} LPA` : "-"}</TableCell>
                    <TableCell>
                      {drive.application_deadline
                        ? new Date(drive.application_deadline).toLocaleDateString()
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={drive.status === "active" ? "default" : "secondary"}
                        className={drive.status === "active" ? "bg-green-600" : ""}
                      >
                        {drive.status}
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
                            <Link href={`/admin/placements/${drive.id}`}>
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/admin/placements/${drive.id}/edit`}>
                              <Pencil className="w-4 h-4 mr-2" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          {drive.status === "active" ? (
                            <DropdownMenuItem onClick={() => handleStatusChange(drive.id, "closed")}>
                              Close Drive
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => handleStatusChange(drive.id, "active")}>
                              Reopen Drive
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDelete(drive.id)}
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
                <Building2 className="w-8 h-8 text-muted-foreground" />
              </div>
              <CardTitle className="mb-2">No placement drives</CardTitle>
              <CardDescription className="text-center mb-4">
                Create your first placement drive to get started
              </CardDescription>
              <Button asChild>
                <Link href="/admin/placements/new">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Drive
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
