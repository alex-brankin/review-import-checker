import { OpenAI } from "openai"
import { NextResponse } from "next/server"
import pdf from "pdf-parse"

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(req: Request) {
    try {
        const formData = await req.formData()
        const file = formData.get("file") as File | null
        let transcript = formData.get("transcript") as string || ""

        if (!process.env.OPENAI_API_KEY) {
            return NextResponse.json({ error: "OpenAI API Key not found." }, { status: 500 })
        }

        // Handle PDF processing if a file is uploaded
        if (file && file.name.endsWith(".pdf")) {
            const arrayBuffer = await file.arrayBuffer()
            const buffer = Buffer.from(arrayBuffer)
            const data = await pdf(buffer)
            transcript = data.text || transcript
        } else if (file && file.name.endsWith(".txt")) {
            transcript = await file.text()
        }

        if (!transcript || transcript.trim().length < 10) {
            return NextResponse.json({ error: "Transcript is too short or empty." }, { status: 400 })
        }

        const systemPrompt = `You are a world-class Customer Success Specialist at REVIEWS.io.
Your goal is to handle difficult customer scenarios, objections, or churn threats with precision, empathy, and value-driven logic.

OBJECTIVE:
Analyze the provided Intercom chat transcript or message context and draft the PERFECT reply.

GUIDELINES:
1.  EMPATHY FIRST: Start by acknowledging the customer's specific frustration or point of view without being overly apologetic if not necessary.
2.  VALUE RE-REITERATION: Subtly remind them why they use reviews or our platform.
3.  DIRECT ANSWER: Address the objection head-on (pricing, bugs, feature gaps).
4.  THE PIVOT: Move them toward a solution, a meeting, or a specific action.
5.  TONE: Professional, confident, yet human. No corporate fluff.
6.  FORMAT: Draft exactly what the CS agent should send. Include a short "Strategy Tip" at the end if there's a specific nuance they should keep in mind.

${transcript.includes("Intercom") ? "Note: This is an Intercom chat export. Identify the client's last message and respond accordingly." : ""}
`

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: `Here is the conversation context:\n\n${transcript}\n\nDraft the best response for me to send now.` }
            ],
            temperature: 0.7,
        })

        const text = completion.choices[0].message.content || ""

        return NextResponse.json({
            text: text.trim(),
        })

    } catch (error: any) {
        console.error("Objection Logic Error:", error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
