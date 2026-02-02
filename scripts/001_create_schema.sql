-- CareerPath Database Schema
-- ================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================
-- PROFILES TABLE (extends auth.users)
-- ================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================
-- STUDENTS TABLE
-- ================================
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  roll_number TEXT UNIQUE,
  department TEXT,
  batch_year INTEGER,
  current_year INTEGER,
  cgpa DECIMAL(4,2),
  backlogs INTEGER DEFAULT 0,
  career_interest TEXT,
  about TEXT,
  linkedin_url TEXT,
  github_url TEXT,
  portfolio_url TEXT,
  profile_completion INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ================================
-- ACADEMIC RECORDS
-- ================================
CREATE TABLE IF NOT EXISTS public.academic_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  semester INTEGER NOT NULL,
  sgpa DECIMAL(4,2),
  year INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================
-- SKILLS TABLE
-- ================================
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  level TEXT CHECK (level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================
-- PROJECTS TABLE
-- ================================
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  tech_stack TEXT[],
  start_date DATE,
  end_date DATE,
  project_url TEXT,
  github_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================
-- CERTIFICATIONS TABLE
-- ================================
CREATE TABLE IF NOT EXISTS public.certifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  issuer TEXT,
  issue_date DATE,
  expiry_date DATE,
  credential_url TEXT,
  credential_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================
-- EXPERIENCE TABLE
-- ================================
CREATE TABLE IF NOT EXISTS public.experiences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  location TEXT,
  type TEXT CHECK (type IN ('internship', 'full-time', 'part-time', 'freelance')),
  start_date DATE,
  end_date DATE,
  is_current BOOLEAN DEFAULT FALSE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================
-- INTERNSHIPS (Listings by Admin)
-- ================================
CREATE TABLE IF NOT EXISTS public.internships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT,
  duration TEXT,
  stipend TEXT,
  domain TEXT,
  required_skills TEXT[],
  min_cgpa DECIMAL(4,2),
  eligible_departments TEXT[],
  eligible_batches INTEGER[],
  max_backlogs INTEGER DEFAULT 0,
  application_deadline DATE,
  start_date DATE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'closed', 'draft')),
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================
-- PLACEMENT DRIVES
-- ================================
CREATE TABLE IF NOT EXISTS public.placement_drives (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name TEXT NOT NULL,
  job_title TEXT NOT NULL,
  description TEXT,
  location TEXT,
  package_lpa DECIMAL(10,2),
  job_type TEXT CHECK (job_type IN ('full-time', 'contract')),
  domain TEXT,
  required_skills TEXT[],
  min_cgpa DECIMAL(4,2),
  eligible_departments TEXT[],
  eligible_batches INTEGER[],
  max_backlogs INTEGER DEFAULT 0,
  rounds TEXT[],
  application_deadline DATE,
  drive_date DATE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'closed', 'draft', 'completed')),
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================
-- INTERNSHIP APPLICATIONS
-- ================================
CREATE TABLE IF NOT EXISTS public.internship_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  internship_id UUID NOT NULL REFERENCES public.internships(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'applied' CHECK (status IN ('applied', 'shortlisted', 'interview', 'selected', 'rejected', 'withdrawn')),
  applied_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(internship_id, student_id)
);

-- ================================
-- PLACEMENT APPLICATIONS
-- ================================
CREATE TABLE IF NOT EXISTS public.placement_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  drive_id UUID NOT NULL REFERENCES public.placement_drives(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'applied' CHECK (status IN ('applied', 'shortlisted', 'round1', 'round2', 'round3', 'selected', 'rejected', 'withdrawn')),
  current_round INTEGER DEFAULT 0,
  applied_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(drive_id, student_id)
);

-- ================================
-- RESUMES TABLE (ResumeWise AI)
-- ================================
CREATE TABLE IF NOT EXISTS public.resumes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  target_role TEXT,
  summary TEXT,
  skills JSONB DEFAULT '[]',
  education JSONB DEFAULT '[]',
  experience JSONB DEFAULT '[]',
  projects JSONB DEFAULT '[]',
  certifications JSONB DEFAULT '[]',
  ats_score INTEGER,
  ai_feedback JSONB,
  template TEXT DEFAULT 'professional',
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================
-- INTERVIEW SESSIONS (Prepwise AI)
-- ================================
CREATE TABLE IF NOT EXISTS public.interview_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  conversation JSONB DEFAULT '[]',
  overall_score INTEGER,
  feedback JSONB,
  duration_minutes INTEGER,
  status TEXT DEFAULT 'in-progress' CHECK (status IN ('in-progress', 'completed', 'abandoned')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- ================================
-- NOTIFICATIONS
-- ================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT,
  type TEXT CHECK (type IN ('info', 'success', 'warning', 'drive', 'application')),
  is_read BOOLEAN DEFAULT FALSE,
  link TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================
-- ROW LEVEL SECURITY POLICIES
-- ================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placement_drives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internship_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placement_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "admins_select_all_profiles" ON public.profiles FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Students policies
CREATE POLICY "students_select_own" ON public.students FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "students_insert_own" ON public.students FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "students_update_own" ON public.students FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "students_delete_own" ON public.students FOR DELETE USING (user_id = auth.uid());
CREATE POLICY "admins_select_all_students" ON public.students FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Academic records policies
CREATE POLICY "academic_select_own" ON public.academic_records FOR SELECT 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "academic_insert_own" ON public.academic_records FOR INSERT 
  WITH CHECK (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "academic_update_own" ON public.academic_records FOR UPDATE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "academic_delete_own" ON public.academic_records FOR DELETE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));

-- Skills policies
CREATE POLICY "skills_select_own" ON public.skills FOR SELECT 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "skills_insert_own" ON public.skills FOR INSERT 
  WITH CHECK (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "skills_update_own" ON public.skills FOR UPDATE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "skills_delete_own" ON public.skills FOR DELETE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));

-- Projects policies
CREATE POLICY "projects_select_own" ON public.projects FOR SELECT 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "projects_insert_own" ON public.projects FOR INSERT 
  WITH CHECK (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "projects_update_own" ON public.projects FOR UPDATE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "projects_delete_own" ON public.projects FOR DELETE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));

-- Certifications policies
CREATE POLICY "certs_select_own" ON public.certifications FOR SELECT 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "certs_insert_own" ON public.certifications FOR INSERT 
  WITH CHECK (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "certs_update_own" ON public.certifications FOR UPDATE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "certs_delete_own" ON public.certifications FOR DELETE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));

-- Experiences policies
CREATE POLICY "exp_select_own" ON public.experiences FOR SELECT 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "exp_insert_own" ON public.experiences FOR INSERT 
  WITH CHECK (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "exp_update_own" ON public.experiences FOR UPDATE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "exp_delete_own" ON public.experiences FOR DELETE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));

-- Internships policies (public read, admin write)
CREATE POLICY "internships_select_all" ON public.internships FOR SELECT USING (status = 'active');
CREATE POLICY "admins_manage_internships" ON public.internships FOR ALL 
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Placement drives policies (public read, admin write)
CREATE POLICY "drives_select_all" ON public.placement_drives FOR SELECT USING (status IN ('active', 'completed'));
CREATE POLICY "admins_manage_drives" ON public.placement_drives FOR ALL 
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Internship applications policies
CREATE POLICY "int_apps_select_own" ON public.internship_applications FOR SELECT 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "int_apps_insert_own" ON public.internship_applications FOR INSERT 
  WITH CHECK (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "int_apps_update_own" ON public.internship_applications FOR UPDATE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "admins_manage_int_apps" ON public.internship_applications FOR ALL 
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Placement applications policies
CREATE POLICY "place_apps_select_own" ON public.placement_applications FOR SELECT 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "place_apps_insert_own" ON public.placement_applications FOR INSERT 
  WITH CHECK (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "place_apps_update_own" ON public.placement_applications FOR UPDATE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "admins_manage_place_apps" ON public.placement_applications FOR ALL 
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Resumes policies
CREATE POLICY "resumes_select_own" ON public.resumes FOR SELECT 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "resumes_insert_own" ON public.resumes FOR INSERT 
  WITH CHECK (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "resumes_update_own" ON public.resumes FOR UPDATE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "resumes_delete_own" ON public.resumes FOR DELETE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));

-- Interview sessions policies
CREATE POLICY "interviews_select_own" ON public.interview_sessions FOR SELECT 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "interviews_insert_own" ON public.interview_sessions FOR INSERT 
  WITH CHECK (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "interviews_update_own" ON public.interview_sessions FOR UPDATE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));
CREATE POLICY "interviews_delete_own" ON public.interview_sessions FOR DELETE 
  USING (student_id IN (SELECT id FROM public.students WHERE user_id = auth.uid()));

-- Notifications policies
CREATE POLICY "notifications_select_own" ON public.notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "notifications_update_own" ON public.notifications FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "admins_insert_notifications" ON public.notifications FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') OR user_id = auth.uid());

-- ================================
-- TRIGGERS FOR AUTO-CREATE PROFILE
-- ================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NULL),
    COALESCE(NEW.raw_user_meta_data ->> 'role', 'student')
  )
  ON CONFLICT (id) DO NOTHING;

  -- If role is student, also create student record
  IF COALESCE(NEW.raw_user_meta_data ->> 'role', 'student') = 'student' THEN
    INSERT INTO public.students (user_id, department, batch_year)
    VALUES (
      NEW.id,
      NEW.raw_user_meta_data ->> 'department',
      (NEW.raw_user_meta_data ->> 'batch_year')::INTEGER
    )
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ================================
-- UPDATED_AT TRIGGER FUNCTION
-- ================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON public.students FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_internships_updated_at BEFORE UPDATE ON public.internships FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_drives_updated_at BEFORE UPDATE ON public.placement_drives FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_int_apps_updated_at BEFORE UPDATE ON public.internship_applications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_place_apps_updated_at BEFORE UPDATE ON public.placement_applications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_resumes_updated_at BEFORE UPDATE ON public.resumes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
