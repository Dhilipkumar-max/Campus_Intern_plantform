"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { 
  Plus, 
  Award, 
  Calendar, 
  ExternalLink, 
  Pencil, 
  Trash2,
  Loader2
} from "lucide-react"

interface Certification {
  id: string
  name: string
  issuing_organization: string
  issue_date: string
  expiry_date: string | null
  credential_id: string | null
  credential_url: string | null
}

export default function CertificationsPage() {
  const [certifications, setCertifications] = useState<Certification[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '',
    issuing_organization: '',
    issue_date: '',
    expiry_date: '',
    credential_id: '',
    credential_url: ''
  })
  const supabase = createClient()

  useEffect(() => {
    loadCertifications()
  }, [])

  async function loadCertifications() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: student } = await supabase
      .from('students')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (student) {
      const { data, error } = await supabase
        .from('certifications')
        .select('*')
        .eq('student_id', student.id)
        .order('issue_date', { ascending: false })

      if (!error && data) {
        setCertifications(data)
      }
    }
    setLoading(false)
  }

  async function handleSubmit() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    setSaving(true)

    try {
      const { data: student } = await supabase
        .from('students')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (!student) throw new Error('Student profile not found')

      const certData = {
        student_id: student.id,
        name: form.name,
        issuing_organization: form.issuing_organization,
        issue_date: form.issue_date,
        expiry_date: form.expiry_date || null,
        credential_id: form.credential_id || null,
        credential_url: form.credential_url || null
      }

      if (editingId) {
        const { error } = await supabase
          .from('certifications')
          .update(certData)
          .eq('id', editingId)
        
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('certifications')
          .insert(certData)
        
        if (error) throw error
      }

      resetForm()
      loadCertifications()
    } catch (error) {
      console.error('Failed to save certification:', error)
      alert('Failed to save certification')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this certification?')) return

    const { error } = await supabase
      .from('certifications')
      .delete()
      .eq('id', id)

    if (!error) {
      loadCertifications()
    }
  }

  function editCertification(cert: Certification) {
    setForm({
      name: cert.name,
      issuing_organization: cert.issuing_organization,
      issue_date: cert.issue_date,
      expiry_date: cert.expiry_date || '',
      credential_id: cert.credential_id || '',
      credential_url: cert.credential_url || ''
    })
    setEditingId(cert.id)
    setShowForm(true)
  }

  function resetForm() {
    setForm({
      name: '',
      issuing_organization: '',
      issue_date: '',
      expiry_date: '',
      credential_id: '',
      credential_url: ''
    })
    setEditingId(null)
    setShowForm(false)
  }

  function isExpired(expiryDate: string | null) {
    if (!expiryDate) return false
    return new Date(expiryDate) < new Date()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Certifications</h1>
          <p className="text-muted-foreground mt-1">
            Add your professional certifications and credentials
          </p>
        </div>
        <Dialog open={showForm} onOpenChange={(open) => { if (!open) resetForm(); setShowForm(open) }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Certification
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit' : 'Add'} Certification</DialogTitle>
              <DialogDescription>
                Add details about your certification
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Certification Name *</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., AWS Solutions Architect"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="org">Issuing Organization *</Label>
                <Input
                  id="org"
                  value={form.issuing_organization}
                  onChange={(e) => setForm({ ...form, issuing_organization: e.target.value })}
                  placeholder="e.g., Amazon Web Services"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="issue_date">Issue Date *</Label>
                  <Input
                    id="issue_date"
                    type="month"
                    value={form.issue_date}
                    onChange={(e) => setForm({ ...form, issue_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiry_date">Expiry Date</Label>
                  <Input
                    id="expiry_date"
                    type="month"
                    value={form.expiry_date}
                    onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="credential_id">Credential ID</Label>
                <Input
                  id="credential_id"
                  value={form.credential_id}
                  onChange={(e) => setForm({ ...form, credential_id: e.target.value })}
                  placeholder="e.g., ABC123XYZ"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="credential_url">Credential URL</Label>
                <Input
                  id="credential_url"
                  type="url"
                  value={form.credential_url}
                  onChange={(e) => setForm({ ...form, credential_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <Button onClick={handleSubmit} className="w-full" disabled={saving || !form.name || !form.issuing_organization || !form.issue_date}>
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                {editingId ? 'Update' : 'Add'} Certification
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
        </div>
      ) : certifications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Certifications Added</h3>
            <p className="text-muted-foreground mb-4">
              Add your professional certifications and credentials
            </p>
            <Button onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Certification
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {certifications.map((cert) => (
            <Card key={cert.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex gap-3">
                    <div className="p-2 rounded-lg bg-yellow-100">
                      <Award className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{cert.name}</h3>
                        {cert.expiry_date && (
                          <Badge variant={isExpired(cert.expiry_date) ? "destructive" : "secondary"}>
                            {isExpired(cert.expiry_date) ? 'Expired' : 'Valid'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{cert.issuing_organization}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
                        <Calendar className="h-3 w-3" />
                        Issued: {new Date(cert.issue_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                        {cert.expiry_date && (
                          <span>| Expires: {new Date(cert.expiry_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                        )}
                      </div>
                      {cert.credential_id && (
                        <p className="text-xs text-muted-foreground mt-1">ID: {cert.credential_id}</p>
                      )}
                      {cert.credential_url && (
                        <a 
                          href={cert.credential_url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-xs text-primary flex items-center gap-1 mt-2 hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          View Credential
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => editCertification(cert)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(cert.id)}>
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
