export interface ReviewStats {
    total: number
    stars: {
        1: number
        2: number
        3: number
        4: number
        5: number
    }
    average: number
}

export interface FlaggedReview {
    id: string
    content: string // Summary or snippet
    reason: string
    severity: "low" | "medium" | "high"
    author?: string
    email?: string
    reviewTitle?: string
    reviewText?: string
}

export interface VerificationResult {
    csvStats: ReviewStats
    onlineStats: ReviewStats | null
    credibilityScore: number
    matchCount: number
    missingCount: number
    warnings: string[]
    flaggedReviews: FlaggedReview[]
    missingReviews?: any[]
    scoreBreakdown: string[]
    allReviews?: any[]
}
