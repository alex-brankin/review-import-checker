import { OpenAI } from "openai"
import { NextResponse } from "next/server"

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(req: Request) {
    try {
        const { channel, context, agentName, customerName, isTechnicalNote, includeApology, askClarification, type } = await req.json()

        if (!process.env.OPENAI_API_KEY) {
            return NextResponse.json({ error: "OpenAI API Key not found. Please add OPENAI_API_KEY to your .env.local file." }, { status: 500 })
        }

        const getChannelPrompt = (channel: string, agentName: string) => {
            switch (channel) {
                case 'livechat':
                    return `
LIVECHAT SPECIFIC (FOR CUSTOMER):
- Keep replies short, conversational, and helpful.
- Use a friendly, approachable tone.
- DO NOT use any sign-off or "Best regards".
`;
                case 'email':
                    return `
EMAIL SPECIFIC (FOR CUSTOMER):
- Goal: Reduce back-and-forth by being as efficient and proactive as possible.
- If the customer's request is missing details (e.g., Order ID, SKU, URL), proactively ask for all of them in this reply.
- Anticipate the customer's next question and provide the answer or a clear "if this, then that" set of instructions.
- Keep tone polite, professional, and easy to understand.
- Mirror the customer's tone where appropriate.
- ALWAYS end with this exact sign-off (and nothing else):
Best regards,
${agentName || '[Agent Name]'}
- IMPORTANT: DO NOT include a subject line in the output. Just the body.
`;
                case 'ticket':
                    return `
TICKET UPDATE SPECIFIC (INTERNAL HANDOVER TO T2/T3):
- Goal: Extreme efficiency. Max 2-3 sentences per section.
- Use simple, punchy bullet points.
- Extract only core technical facts.
- Structure:
  • PROBLEM: [1 sentence max]
  • CAUSE: [1 sentence max]
  • ACTION: [1 short bullet point]
- NO greetings, NO intro/outro, NO fluff.
- Use objective, engineering language.
`;
                default:
                    return '';
            }
        }

        const generalGuidelines = channel === 'ticket'
            ? `GENERAL GUIDELINES (INTERNAL TICKET):
- Be as brief as humanly possible.
- Use direct, objective language.
- Ensure the issue is described accurately so T2/T3 can act without further questions.`
            : `GENERAL GUIDELINES:
- Provide clear answers without unnecessary detail.
- Be helpful and friendly.
- If the user asks for SKU/Product (askClarification toggle), politely ask for the product name and SKU.`;

        const systemPrompt = `You are a Customer Success agent at REVIEWS.io. 
Your goal is to reword messages for LiveChat, Email, or Internal Engineering Tickets.

${generalGuidelines}

${getChannelPrompt(channel, agentName)}

${isTechnicalNote && channel !== 'ticket' ? `
TECHNICAL NOTE TRANSLATION:
- You are translating a technical note (often using "they/them") into a message to the customer ("you/your").
- Convert technical jargon into customer-friendly language.
- Rephrase "Tell them..." or "They have..." into direct address: "I've checked with our engineering team... you have..."
` : ''}

${includeApology ? 'Lead with a short, sincere apology for any frustration caused.' : ''}

CONTEXT:
${context}

The customer name is: ${customerName || 'the customer'}
`

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: `Please reword the following context into a ready-to-send ${channel} message: ${context}` }
            ],
            temperature: 0.7,
        })

        const text = completion.choices[0].message.content || ""

        // Simple rationale generation based on what was applied
        const rationale = [
            channel === 'ticket'
                ? "Formatted for internal engineering Handover (T2/T3)."
                : `Aligned with REVIEWS.io ${channel === 'livechat' ? 'LiveChat' : 'Email'} guidelines.`,
            isTechnicalNote ? "Translated technical jargon for customer clarity." : null,
            includeApology ? "Included empathy statement." : null,
            askClarification ? "Requested product/SKU details." : null,
        ].filter(Boolean) as string[]

        return NextResponse.json({
            text: text.trim(),
            rationale,
            safetyFlags: text.toLowerCase().includes("refund") ? ["Message mentions refunds - verify policy."] : []
        })

    } catch (error: any) {
        console.error("OpenAI Error:", error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
