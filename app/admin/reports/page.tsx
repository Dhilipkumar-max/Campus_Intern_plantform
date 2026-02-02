"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Briefcase,
  GraduationCap,
  Download,
  Calendar,
  Target,
  Award,
  Building
} from "lucide-react"

interface PlacementStats {
  totalDrives: number
  activeDrives: number
  totalApplications: number
  totalPlacements: number
  averagePackage: number
  highestPackage: number
}

interface DepartmentStats {
  department: string
  students: number
  placed: number
  placementRate: number
}

interface CompanyStats {
  company: string
  offers: number
  avgPackage: number
}

export default function AdminReportsPage() {
  const [timeRange, setTimeRange] = useState('this_year')
  const [placementStats, setPlacementStats] = useState<PlacementStats>({
    totalDrives: 0,
    activeDrives: 0,
    totalApplications: 0,
    totalPlacements: 0,
    averagePackage: 0,
    highestPackage: 0
  })
  const [departmentStats, setDepartmentStats] = useState<DepartmentStats[]>([])
  const [companyStats, setCompanyStats] = useState<CompanyStats[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadStats()
  }, [timeRange])

  async function loadStats() {
    setLoading(true)
    
    // Load placement drives stats
    const { data: drives } = await supabase
      .from('placement_drives')
      .select('*, applications(*)')
    
    if (drives) {
      const activeDrives = drives.filter(d => d.status === 'active').length
      const allApplications = drives.flatMap(d => d.applications || [])
      const selectedApplications = allApplications.filter(a => a.status === 'selected')
      const packages = selectedApplications.map(a => a.offered_package || 0).filter(p => p > 0)
      
      setPlacementStats({
        totalDrives: drives.length,
        activeDrives,
        totalApplications: allApplications.length,
        totalPlacements: selectedApplications.length,
        averagePackage: packages.length > 0 ? packages.reduce((a, b) => a + b, 0) / packages.length : 0,
        highestPackage: packages.length > 0 ? Math.max(...packages) : 0
      })
    }

    // Load department-wise stats
    const { data: students } = await supabase
      .from('students')
      .select('department, placement_status')
    
    if (students) {
      const deptMap = new Map<string, { total: number; placed: number }>()
      students.forEach(s => {
        const dept = s.department || 'Unknown'
        const current = deptMap.get(dept) || { total: 0, placed: 0 }
        current.total++
        if (s.placement_status === 'placed') current.placed++
        deptMap.set(dept, current)
      })
      
      setDepartmentStats(
        Array.from(deptMap.entries()).map(([dept, stats]) => ({
          department: dept,
          students: stats.total,
          placed: stats.placed,
          placementRate: stats.total > 0 ? Math.round((stats.placed / stats.total) * 100) : 0
        })).sort((a, b) => b.placementRate - a.placementRate)
      )
    }

    // Load company-wise stats (mock data for now)
    const { data: driveData } = await supabase
      .from('placement_drives')
      .select('company_name, applications(status, offered_package)')
    
    if (driveData) {
      const companyMap = new Map<string, { offers: number; packages: number[] }>()
      driveData.forEach(d => {
        const selected = (d.applications || []).filter((a: { status: string }) => a.status === 'selected')
        if (selected.length > 0) {
          const current = companyMap.get(d.company_name) || { offers: 0, packages: [] }
          current.offers += selected.length
          selected.forEach((a: { offered_package?: number }) => {
            if (a.offered_package) current.packages.push(a.offered_package)
          })
          companyMap.set(d.company_name, current)
        }
      })
      
      setCompanyStats(
        Array.from(companyMap.entries()).map(([company, stats]) => ({
          company,
          offers: stats.offers,
          avgPackage: stats.packages.length > 0 
            ? stats.packages.reduce((a, b) => a + b, 0) / stats.packages.length 
            : 0
        })).sort((a, b) => b.offers - a.offers).slice(0, 10)
      )
    }

    setLoading(false)
  }

  function formatCurrency(amount: number) {
    if (amount >= 100000) {
      return `${(amount / 100000).toFixed(1)}L`
    }
    return `${(amount / 1000).toFixed(0)}K`
  }

  function exportReport() {
    // Generate CSV export
    const csvData = [
      ['Placement Report'],
      ['Generated on', new Date().toLocaleDateString()],
      [''],
      ['Summary Stats'],
      ['Total Drives', placementStats.totalDrives],
      ['Active Drives', placementStats.activeDrives],
      ['Total Applications', placementStats.totalApplications],
      ['Total Placements', placementStats.totalPlacements],
      ['Average Package', placementStats.averagePackage],
      ['Highest Package', placementStats.highestPackage],
      [''],
      ['Department-wise Stats'],
      ['Department', 'Students', 'Placed', 'Placement Rate'],
      ...departmentStats.map(d => [d.department, d.students, d.placed, `${d.placementRate}%`]),
      [''],
      ['Top Companies'],
      ['Company', 'Offers', 'Avg Package'],
      ...companyStats.map(c => [c.company, c.offers, formatCurrency(c.avgPackage)])
    ]

    const csv = csvData.map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `placement_report_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Comprehensive placement and internship analytics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="this_month">This Month</SelectItem>
              <SelectItem value="this_quarter">This Quarter</SelectItem>
              <SelectItem value="this_year">This Year</SelectItem>
              <SelectItem value="all_time">All Time</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={exportReport}>
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Drives</p>
                <p className="text-2xl font-bold">{placementStats.totalDrives}</p>
                <p className="text-xs text-green-600">{placementStats.activeDrives} active</p>
              </div>
              <Briefcase className="h-8 w-8 text-primary opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Applications</p>
                <p className="text-2xl font-bold">{placementStats.totalApplications}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Placements</p>
                <p className="text-2xl font-bold">{placementStats.totalPlacements}</p>
                <p className="text-xs text-muted-foreground">
                  {placementStats.totalApplications > 0 
                    ? `${Math.round((placementStats.totalPlacements / placementStats.totalApplications) * 100)}% conversion`
                    : '0% conversion'}
                </p>
              </div>
              <Award className="h-8 w-8 text-green-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Package</p>
                <p className="text-2xl font-bold">{formatCurrency(placementStats.averagePackage)}</p>
                <p className="text-xs text-muted-foreground">
                  Highest: {formatCurrency(placementStats.highestPackage)}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-yellow-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="departments" className="space-y-4">
        <TabsList>
          <TabsTrigger value="departments">Department Analysis</TabsTrigger>
          <TabsTrigger value="companies">Company Analysis</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="departments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Department-wise Placement Stats
              </CardTitle>
              <CardDescription>
                Placement performance across different departments
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
                </div>
              ) : departmentStats.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No department data available
                </div>
              ) : (
                <div className="space-y-4">
                  {departmentStats.map((dept) => (
                    <div key={dept.department} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{dept.department}</h4>
                        <p className="text-sm text-muted-foreground">
                          {dept.placed} placed out of {dept.students} students
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${dept.placementRate}%` }}
                          />
                        </div>
                        <Badge variant={dept.placementRate >= 70 ? "default" : dept.placementRate >= 50 ? "secondary" : "outline"}>
                          {dept.placementRate}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="companies" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Top Recruiting Companies
              </CardTitle>
              <CardDescription>
                Companies with most placements
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
                </div>
              ) : companyStats.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No company data available
                </div>
              ) : (
                <div className="space-y-4">
                  {companyStats.map((company, index) => (
                    <div key={company.company} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-medium">{company.company}</h4>
                          <p className="text-sm text-muted-foreground">
                            Avg Package: {formatCurrency(company.avgPackage)}
                          </p>
                        </div>
                      </div>
                      <Badge variant="default">{company.offers} offers</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Placement Trends
              </CardTitle>
              <CardDescription>
                Historical placement data and trends
              </CardDescription>
            </CardHeader>
            <CardContent className="py-12 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Trend analysis will be available as more data is collected over time.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
