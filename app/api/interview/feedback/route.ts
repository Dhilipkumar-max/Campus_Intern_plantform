import { generateObject } from 'ai'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { google } from '@ai-sdk/google'

const feedbackSchema = z.object({
  overall_score: z.number().describe('Overall interview performance score from 0-100'),
  communication_score: z.number().describe('Communication skills score from 0-100'),
  technical_score: z.number().describe('Technical knowledge score from 0-100'),
  problem_solving_score: z.number().describe('Problem solving ability score from 0-100'),
  confidence_score: z.number().describe('Confidence and composure score from 0-100'),
  summary: z.string().describe('Brief summary of the interview performance'),
  strengths: z.array(z.string()).describe('Key strengths demonstrated'),
  areas_for_improvement: z.array(z.string()).describe('Areas that need improvement'),
  specific_feedback: z.array(z.object({
    question: z.string(),
    answer_quality: z.string(),
    suggestion: z.string()
  })).describe('Feedback for specific questions and answers'),
  recommended_resources: z.array(z.object({
    topic: z.string(),
    resource_type: z.string(),
    description: z.string()
  })).describe('Recommended learning resources based on performance'),
  tips_for_next_interview: z.array(z.string()).describe('Tips to improve for the next interview')
})

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { messages, interviewType, targetRole, sessionId } = await req.json()

    const conversationHistory = messages.map((m: { role: string; parts?: { type: string; text: string }[]; content?: string }) => {
      const text = m.parts?.filter(p => p.type === 'text').map(p => p.text).join('') || m.content || ''
      return `${m.role}: ${text}`
    }).join('\n\n')

    const result = await generateObject({
      model: google('gemini-2.0-flash'),
      system: `You are an expert interview evaluator. Analyze the following mock interview conversation and provide detailed, constructive feedback.
      
Interview Details:
- Type: ${interviewType || 'technical'}
- Target Role: ${targetRole || 'software developer'}

Evaluate based on:
1. Technical accuracy and depth of knowledge
2. Communication clarity and structure
3. Problem-solving approach
4. Confidence and professionalism
5. Relevance of answers to questions asked`,
      prompt: `Analyze this interview conversation and provide comprehensive feedback:

${conversationHistory}

Provide detailed feedback to help the candidate improve their interview performance.`,
      schema: feedbackSchema
    })

    // Save the session feedback to database
    if (sessionId) {
      const { error } = await supabase
        .from('interview_sessions')
        .update({
          feedback: result.object,
          overall_score: result.object.overall_score,
          status: 'completed'
        })
        .eq('id', sessionId)
        .eq('user_id', user.id)

      if (error) {
        console.error('Failed to save feedback:', error)
      }
    }

    return Response.json({ feedback: result.object })
  } catch (error) {
    console.error('Interview feedback error:', error)
    return Response.json({ error: 'Failed to generate feedback' }, { status: 500 })
  }
}
