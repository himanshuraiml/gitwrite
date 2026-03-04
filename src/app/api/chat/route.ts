import { createOpenAI } from '@ai-sdk/openai';
import { streamText } from 'ai';

// Next.js Edge Runtime configuration
export const runtime = 'edge';

export async function POST(req: Request) {
  try {
    const { messages, selectedText, groqKey } = await req.json();

    if (!groqKey) {
      return new Response(JSON.stringify({ error: "No Groq API key provided in settings." }), { status: 401 });
    }

    // Initialize Groq client dynamically using the user's provided key
    const groq = createOpenAI({
      baseURL: 'https://api.groq.com/openai/v1',
      apiKey: groqKey,
    });

    const systemMessage = {
      role: 'system',
      content: selectedText
        ? `You are an academic writing assistant. The user wants you to improve or discuss the following selected text from their paper: "${selectedText}"`
        : `You are an academic writing assistant helping the user draft a research paper.`
    };

    const result = await streamText({
      model: groq('llama-3.3-70b-versatile'),
      messages: [systemMessage, ...messages],
    });

    return result.toDataStreamResponse();
  } catch (error: any) {
    console.error("Groq API Error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
