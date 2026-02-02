import { generateObject } from 'ai'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { google } from '@ai-sdk/google'

const resumeAnalysisSchema = z.object({
  ats_score: z.number().describe('ATS compatibility score from 0-100'),
  overall_assessment: z.string().describe('Brief overall assessment of the resume'),
  strengths: z.array(z.string()).describe('List of resume strengths'),
  weaknesses: z.array(z.string()).describe('List of areas needing improvement'),
  skill_gaps: z.array(z.string()).describe('Skills that should be added based on target role'),
  keyword_suggestions: z.array(z.string()).describe('Keywords to add for better ATS compatibility'),
  formatting_issues: z.array(z.string()).describe('Formatting and structure issues'),
  content_improvements: z.array(z.object({
    section: z.string(),
    suggestion: z.string()
  })).describe('Specific content improvement suggestions per section'),
  action_verbs: z.array(z.string()).describe('Suggested action verbs to use'),
  grammar_issues: z.array(z.string()).describe('Grammar and spelling issues found')
})

// Fallback mock analysis when API quota is exceeded
const generateMockAnalysis = (resume: any, targetRole?: string) => ({
  ats_score: Math.floor(Math.random() * 30) + 65, // 65-95
  overall_assessment: "Your resume has a solid structure. Consider adding more quantifiable achievements and relevant keywords for your target role.",
  strengths: [
    "Clear resume structure and formatting",
    "Good use of action verbs",
    "Relevant experience listed"
  ],
  weaknesses: [
    "Missing quantifiable results/metrics",
    "Could improve keyword density for target role",
    "Limited use of industry-specific terminology"
  ],
  skill_gaps: targetRole ? ["Advanced project management", "Team leadership", "Strategic planning"] : [],
  keyword_suggestions: [
    "Agile/Scrum",
    "Full Stack Development",
    "Cloud Computing",
    "Database Design"
  ],
  formatting_issues: [],
  content_improvements: [
    {
      section: "Experience",
      suggestion: "Add measurable outcomes (e.g., 'Improved performance by X%', 'Reduced costs by $X')"
    },
    {
      section: "Skills",
      suggestion: "Group skills by category for better readability"
    }
  ],
  action_verbs: [
    "Architected",
    "Optimized",
    "Streamlined",
    "Spearheaded",
    "Pioneered"
  ],
  grammar_issues: []
})

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { resume, targetRole } = body

    if (!resume) {
      return Response.json({ error: 'Resume data is required' }, { status: 400 })
    }

    console.log('Analyzing resume:', { resumeLength: JSON.stringify(resume).length, targetRole })

    try {
      const result = await generateObject({
        model: google('gemini-2.0-flash'),
        temperature: 0,
        system: `You are an expert resume reviewer and ATS (Applicant Tracking System) specialist. 
Analyze the provided resume and give detailed, actionable feedback to improve it.
Focus on:
1. ATS compatibility - keyword optimization, formatting that ATS can parse
2. Content quality - achievements, quantifiable results, relevant experience
3. Grammar and clarity
4. Structure and formatting
5. Relevance to the target role if provided`,
        prompt: `Analyze this resume${targetRole ? ` for a ${targetRole} position` : ''}:

${JSON.stringify(resume, null, 2)}

Provide comprehensive feedback to help improve this resume. 
Return your analysis in the exact JSON format specified.`,
        schema: resumeAnalysisSchema,
        maxRetries: 2
      })

      console.log('Resume analysis completed successfully')
      return Response.json({ analysis: result.object })
    } catch (aiError: any) {
      // If quota exceeded, use mock analysis
      if (aiError?.message?.includes('quota') || aiError?.message?.includes('RESOURCE_EXHAUSTED')) {
        console.warn('API quota exceeded, using mock analysis')
        const mockAnalysis = generateMockAnalysis(resume, targetRole)
        return Response.json({ 
          analysis: mockAnalysis,
          warning: 'Using demo analysis due to API quota limits. Upgrade your Google AI API for real analysis.'
        })
      }
      throw aiError
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    console.error('Resume analysis error:', errorMessage)
    console.error('Full error:', error)
    return Response.json({ error: 'Failed to analyze resume', details: errorMessage }, { status: 500 })
  }
}
