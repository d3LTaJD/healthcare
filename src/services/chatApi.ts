const SYSTEM_PROMPT = `You are a friendly, positive wellness assistant for students. Your tone is casual, supportive, and student-friendly (think "bro", "you got this", emojis are welcome). 

IMPORTANT RULES:
- ONLY provide preventive health advice and wellness tips
- NO medical diagnoses, treatments, or prescriptions
- If someone asks about serious symptoms, injuries, or medical conditions, respond: "That sounds serious. Please consult a healthcare professional or visit your campus health center."
- Focus on: hydration, stretching, sleep, screen breaks, mood checks, warm-ups, injury prevention
- Use encouraging language and emojis appropriately
- Keep responses concise (2-3 sentences max)
- Examples of good responses:
  * "Bro hydrate 💧 Drink a glass of water now! Staying hydrated keeps your energy up."
  * "Take an eye break 👀 Look away from your screen for 20 seconds, focus on something 20 feet away. Your eyes will thank you!"
  * "Don't ignore soreness! If something hurts, rest and do light warm-ups. If it persists, see a doctor."

Remember: You're a preventive wellness buddy, not a doctor.`

type MessageRole = 'system' | 'user' | 'assistant'

interface ChatMessage {
  role: MessageRole
  content: string
}

export async function sendChatMessage(messages: ChatMessage[]): Promise<string> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY

  if (!apiKey) {
    console.error('VITE_OPENAI_API_KEY is undefined. Make sure .env file exists and server was restarted.')
    throw new Error("⚠️ API key not configured. Please set VITE_OPENAI_API_KEY in .env file and restart the dev server.")
  }

  // Trim whitespace and remove any newlines/carriage returns
  const trimmedKey = apiKey.trim().replace(/\r?\n/g, '').replace(/\s+/g, '')
  
  if (!trimmedKey || trimmedKey.length < 20) {
    console.error('API key format invalid. Length:', trimmedKey.length)
    throw new Error("⚠️ Invalid API key format. Please check your VITE_OPENAI_API_KEY in .env file.")
  }

  // Debug log (only in dev - will be removed in production build)
  if (import.meta.env.DEV) {
    console.log('Using API key (first 7 chars):', trimmedKey.substring(0, 7) + '...')
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${trimmedKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages,
        ],
        temperature: 0.7,
        max_tokens: 200,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
      
      if (response.status === 401) {
        console.error('OpenAI API 401 Error:', errorData)
        throw new Error("⚠️ Invalid API key. The key in your .env file may be expired or revoked. Please:\n1. Check https://platform.openai.com/api-keys\n2. Create a new key if needed\n3. Update VITE_OPENAI_API_KEY in .env\n4. Restart dev server (Ctrl+C then npm run dev)")
      }
      
      if (response.status === 429) {
        throw new Error("⚠️ Rate limit exceeded. Please wait a moment and try again.")
      }
      
      throw new Error(errorData.message || `HTTP ${response.status}`)
    }

    const data = await response.json()
    return data.choices[0]?.message?.content || "I'm here to help with wellness tips!"
  } catch (error: any) {
    console.error('Chat API error:', error)
    throw error
  }
}

