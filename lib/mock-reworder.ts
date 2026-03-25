export type ReworderInput = {
    channel: "livechat" | "email" | "ticket";
    type: "reword_customer" | "clarify_customer" | "internal_update" | "escalation" | "t2_to_customer";
    tone: "professional_empathy"; // Simplified to one best-practice tone
    includeApology: boolean;
    askClarification: boolean;
    isTechnicalNote: boolean; // Flag for T2/T3 to T1 translation
    context: string;
    agentName: string;
    customerName?: string;
    keyFacts?: string;
};

export type ReworderOutput = {
    text: string;
    rationale: string[];
    safetyFlags: string[];
};

export async function rewordMessage(input: ReworderInput): Promise<ReworderOutput> {
    try {
        const response = await fetch("/api/reword", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(input),
        })

        if (!response.ok) {
            const error = await response.json()
            throw new Error(error.error || "Failed to reword message")
        }

        return await response.json()
    } catch (error: any) {
        console.error("Reword Logic Error:", error)
        // Fallback or error re-throw
        throw error
    }
}
