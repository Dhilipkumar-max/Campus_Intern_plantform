import { generateText, Output } from 'ai'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const generatedContentSchema = z.object({
  professional_summary: z.string().describe('A compelling 2-3 sentence professional summary'),
  skills_suggestions: z.array(z.string()).describe('Relevant skills to add based on the profile'),
  experience_bullets: z.array(z.object({
    company: z.string(),
    bullets: z.array(z.string())
  })).describe('Improved bullet points for each experience entry'),
  project_descriptions: z.array(z.object({
    name: z.string(),
    improved_description: z.string()
  })).describe('Enhanced project descriptions'),
  keywords_to_include: z.array(z.string()).describe('Industry keywords to include for ATS optimization')
})

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { profile, targetRole, industry } = await req.json()

    const result = await generateText({
      model: 'google/gemini-2.0-flash',
      system: `You are an expert resume writer and career coach specializing in ${industry || 'technology'} industry.
Your task is to help improve and enhance resume content to make it more impactful and ATS-friendly.

Guidelines:
1. Use strong action verbs
2. Include quantifiable achievements where possible
3. Tailor content to the target role
4. Optimize for ATS compatibility
5. Keep language professional and concise
6. Highlight transferable skills
7. Focus on impact and results`,
      prompt: `Based on this profile, generate enhanced resume content for a ${targetRole || 'professional'} role:

Profile Information:
${JSON.stringify(profile, null, 2)}

Target Role: ${targetRole || 'Not specified'}
Industry: ${industry || 'Technology'}

Generate improved and enhanced content for the resume.`,
      output: Output.object({ schema: generatedContentSchema })
    })

    return Response.json({ content: result.object })
  } catch (error) {
    console.error('Resume generation error:', error)
    return Response.json({ error: 'Failed to generate resume content' }, { status: 500 })
  }
}
