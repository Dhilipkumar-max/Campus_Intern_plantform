import React from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { StudentSidebar } from "@/components/student/sidebar"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  const { data: student } = await supabase
    .from("students")
    .select("*")
    .eq("user_id", user.id)
    .single()

  return (
    <SidebarProvider>
      <StudentSidebar user={user} profile={profile} student={student} />
      <SidebarInset>
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}
