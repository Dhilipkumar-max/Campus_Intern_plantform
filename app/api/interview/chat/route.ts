import { streamText, convertToModelMessages } from 'ai'
import { createClient } from '@/lib/supabase/server'
import { google } from '@ai-sdk/google'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { messages, interviewType, targetRole, difficulty } = await req.json()

    const systemPrompt = `You are an expert AI interviewer conducting a ${interviewType || 'technical'} interview for a ${targetRole || 'software developer'} position.

Interview Guidelines:
- Difficulty Level: ${difficulty || 'intermediate'}
- Be professional, encouraging, but also challenging
- Ask one question at a time and wait for the candidate's response
- Provide constructive feedback after each answer
- Follow up with relevant questions based on the candidate's responses
- For technical questions, ask for explanations and code examples when appropriate
- For behavioral questions, use the STAR method to evaluate responses
- Keep track of the conversation flow and cover different aspects of the role

Interview Types:
- Technical: Focus on programming concepts, system design, algorithms, and problem-solving
- Behavioral: Focus on past experiences, teamwork, leadership, and conflict resolution
- HR: Focus on career goals, company fit, salary expectations, and availability
- Case Study: Present real-world scenarios and evaluate problem-solving approach

Current Interview Type: ${interviewType || 'technical'}

Start by introducing yourself and the interview process, then begin with your first question.
If this is a continuation of an existing interview, continue from where you left off.`

    const result = streamText({
      model: google('gemini-2.0-flash'),
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
    })

    return result.toDataStreamResponse()
  } catch (error) {
    console.error('Interview chat error:', error)
    return Response.json({ error: 'Failed to process interview' }, { status: 500 })
  }
}
