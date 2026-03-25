import { NextRequest, NextResponse } from "next/server"
import Papa from "papaparse"
import * as cheerio from "cheerio"
import { ReviewStats, VerificationResult, FlaggedReview } from "@/lib/types"
import { scrapeTrustpilot, isTrustpilotUrl } from "@/lib/trustpilot-scraper"

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData()
        const file = formData.get("file") as File
        const type = formData.get("type") as string
        const sourceType = formData.get("sourceType") as string // "url" | "paste"
        const pastedSource = formData.get("pastedSource") as string
        const url = formData.get("url") as string
        const duplicateLogic = formData.get("duplicateLogic") as string // "strict" | "fuzzy" | "id"
        // Derive csvOnly from context
        const csvOnly = !url && !pastedSource

        if (!file) {
            return NextResponse.json({ error: "File is required" }, { status: 400 })
        }

        const text = await file.text()
        const parseResult = Papa.parse(text, { header: true, skipEmptyLines: true })
        const rows = parseResult.data as any[]

        // 0. Parse Pasted Source if applicable
        const sourceReviews: any[] = []
        if (sourceType === "paste" && pastedSource) {
            try {
                if (pastedSource.trim().startsWith("[") || pastedSource.trim().startsWith("{")) {
                    const parsed = JSON.parse(pastedSource)
                    if (Array.isArray(parsed)) sourceReviews.push(...parsed)
                    else sourceReviews.push(parsed)
                } else {
                    // Simple line-based/text parsing
                    const lines = pastedSource.split("\n").filter(l => l.trim().length > 10)
                    lines.forEach((line, i) => sourceReviews.push({ id: `p-${i}`, content: line.trim() }))
                }
            } catch (e) {
                console.error("[VERIFY] Error parsing pasted source:", e)
            }
        }

        // 1. Calculate CSV Stats
        const csvStats: ReviewStats = { total: 0, stars: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, average: 0 }
        let starSum = 0
        let ratedCount = 0

        // 2. Detect Suspicious Reviews (Duplicates & Logic)
        const flaggedReviews: FlaggedReview[] = []
        // Simple Set for tracking duplicates based on logic
        const seenReviews = new Set<string>()
        const contentMap = new Map<string, string>()
        const emailMap = new Map<string, string>()

        rows.forEach((row, index) => {
            csvStats.total++

            let rating = 0
            const ratingKeys = ["rating", "stars", "score", "value", "star"]

            // 2. Suspicious Detection
            let content = ""
            let author = ""
            let email = ""
            let title = ""

            const contentKeys = ["content", "body", "text", "review", "comment"]

            for (const key of Object.keys(row)) {
                const k = key.toLowerCase()

                // Rating calc (if not found yet)
                if (rating === 0 && ratingKeys.some(rk => k.includes(rk))) {
                    const val = parseInt(row[key])
                    if (!isNaN(val) && val >= 1 && val <= 5) {
                        // Already handled in pre-loop if we want, but let's stick to the previous pattern
                        // Actually, the previous pattern iterated rows. Let's fix the logic flow.
                    }
                }

                if (contentKeys.some(ck => k.includes(ck)) && !k.includes("email") && !k.includes("date") && !k.includes("id") && !k.includes("name") && !k.includes("author")) {
                    content = row[key]?.toString().trim() || ""
                }

                if (k.includes("author") || k.includes("name") || k.includes("user")) author = row[key]?.toString().trim() || ""
                if (k.includes("email") || k.includes("mail")) email = row[key]?.toString().trim() || ""
                if (k.includes("title") || k.includes("subject") || k.includes("header") || k.includes("summary")) title = row[key]?.toString().trim() || ""
            }

            const rowId = row.id || `row-${index + 1}`

            // Rating logic (Refined)
            for (const key of Object.keys(row)) {
                if (ratingKeys.some(rk => key.toLowerCase().includes(rk))) {
                    const val = parseInt(row[key])
                    if (!isNaN(val) && val >= 1 && val <= 5) {
                        rating = val
                        break
                    }
                }
            }

            if (rating >= 1 && rating <= 5) {
                csvStats.stars[rating as keyof typeof csvStats.stars]++
                starSum += rating
                ratedCount++
            }

            // Duplicate Detection Logic
            let isDuplicate = false
            let dupReason = ""
            let originalId = ""

            if (duplicateLogic === "id" && row.id && seenReviews.has(row.id)) {
                isDuplicate = true
                dupReason = "Duplicate External ID"
                originalId = row.id
            } else if (duplicateLogic === "fuzzy" && content) {
                // Simplified fuzzy: check if content already seen (exact for now, but placeholder for similarity)
                if (contentMap.has(content)) {
                    isDuplicate = true
                    dupReason = "Fuzzy Content Match"
                    originalId = contentMap.get(content) || ""
                }
            } else if (content && contentMap.has(content)) {
                // Default/Strict: Content match
                isDuplicate = true
                dupReason = "Duplicate Review Text"
                originalId = contentMap.get(content) || ""
            }

            if (isDuplicate) {
                flaggedReviews.push({
                    id: rowId,
                    content: content.substring(0, 50) + "...",
                    reason: `${dupReason} (Original: ${originalId})`,
                    severity: "high",
                    author,
                    email,
                    reviewTitle: title,
                    reviewText: content
                })
            } else {
                if (content) contentMap.set(content, rowId)
                if (row.id) seenReviews.add(row.id)
            }

            // Secondary Checks
            if (content && !isDuplicate) {
                if (content.length < 5) {
                    flaggedReviews.push({
                        id: rowId,
                        content: content,
                        reason: "Extremely short content",
                        severity: "medium",
                        author,
                        email,
                        reviewTitle: title,
                        reviewText: content
                    })
                } else {
                    // 3. Spam/Scam Detection
                    const spamKeywords = [
                        "herpes", "diabetes", "hpv", "cancer", "hsv", "hiv", "thyroid", "psoriasis", "copd", "pcos", "lupus",
                        "weight loss", "miracle", "medicine", "whatsapp", "caster", "lottery", "enlarge", "cure for", "dr.",
                        "testimony", "remedy", "spell", "hiv/aids", "enlargement", "bitcoin", "investment"
                    ]
                    const contentLower = content.toLowerCase()
                    const foundSpamKeywords = spamKeywords.filter(kw => contentLower.includes(kw))

                    // Check for repeated spam patterns (WhatsApp numbers, unusual spacing etc)
                    const hasWhatsApp = /whatsapp|wa\.me|\+\d{7,15}/i.test(contentLower.replace(/\s/g, ''))
                    const hasMiracleClaims = /cure [a-z]+ after \d+ days/i.test(contentLower)

                    if (foundSpamKeywords.length >= 2 || (foundSpamKeywords.length >= 1 && hasWhatsApp) || hasMiracleClaims) {
                        flaggedReviews.push({
                            id: rowId,
                            content: content.substring(0, 50) + "...",
                            reason: hasWhatsApp ? "Scam: Medical/WhatsApp Spam detected" : "Potential scam/spam content detected",
                            severity: "high",
                            author,
                            email,
                            reviewTitle: title,
                            reviewText: content
                        })
                    }
                }
            }

            // Check Author
            if (author && !isDuplicate) {
                if (["customer", "user", "anonymous", "guest"].includes(author.toLowerCase())) {
                    flaggedReviews.push({
                        id: rowId,
                        content: `Author: ${author}`,
                        reason: "Generic author name",
                        severity: "low",
                        author,
                        email,
                        reviewTitle: title,
                        reviewText: content
                    })
                }
            }

            if (email && !isDuplicate) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                if (!emailRegex.test(email)) {
                    flaggedReviews.push({
                        id: rowId,
                        content: `Email: ${email}`,
                        reason: "Invalid email format",
                        severity: "high",
                        author,
                        email,
                        reviewTitle: title,
                        reviewText: content
                    })
                } else {
                    if (emailMap.has(email)) {
                        const originalId = emailMap.get(email)
                        flaggedReviews.push({
                            id: rowId,
                            content: `Email: ${email}`,
                            reason: `Multiple reviews from same email (Original: ${originalId})`,
                            severity: "low",
                            author,
                            email,
                            reviewTitle: title,
                            reviewText: content
                        })
                    } else {
                        emailMap.set(email, rowId)
                    }
                }
            }
        })

        // Collect all reviews for manual scanning
        const allReviews = rows.map((row, index) => {
            let content = ""
            let rating = 0
            let author = ""
            let email = ""
            let orderId = ""
            let title = ""

            const contentKeys = ["content", "body", "text", "review", "comment"]
            const ratingKeys = ["rating", "stars", "score", "value", "star"]
            const authorKeys = ["author", "name", "user", "customer"]
            const emailKeys = ["email", "mail"]
            const orderKeys = ["order", "reference", "ref"]
            const titleKeys = ["title", "subject", "header", "summary"]

            for (const key of Object.keys(row)) {
                const k = key.toLowerCase()

                // Title extraction
                if (titleKeys.some(tk => k.includes(tk))) {
                    if (!title) title = row[key]?.toString().trim() || ""
                }

                // Content extraction (avoiding names/emails/titles)
                if (contentKeys.some(ck => k.includes(ck)) && !k.includes("email") && !k.includes("date") && !k.includes("id") && !k.includes("name") && !k.includes("author") && !k.includes("user") && !k.includes("title")) {
                    if (!content) content = row[key]?.toString().trim() || ""
                }

                // Rating extraction
                if (ratingKeys.some(rk => k.includes(rk))) {
                    if (rating === 0) {
                        const val = parseInt(row[key])
                        if (!isNaN(val) && val >= 1 && val <= 5) rating = val
                    }
                }

                // Author extraction
                if (authorKeys.some(ak => k.includes(ak)) && !k.includes("email") && !k.includes("order")) {
                    if (!author) author = row[key]?.toString().trim() || ""
                }

                // Email extraction
                if (emailKeys.some(ek => k.includes(ek))) {
                    if (!email) email = row[key]?.toString().trim() || ""
                }

                // Order ID extraction
                if (orderKeys.some(ok => k.includes(ok))) {
                    if (!orderId) orderId = row[key]?.toString().trim() || ""
                }
            }

            return {
                id: row.id || `row-${index + 1}`,
                author: author || "Unknown",
                email: email || "",
                rating,
                content,
                orderId,
                title
            }
        })

        if (ratedCount > 0) {
            csvStats.average = starSum / ratedCount
        }

        console.log(`[VERIFY] CSV Stats calculated. Total: ${csvStats.total}, Avg: ${csvStats.average.toFixed(2)}`)
        console.log(`[VERIFY] Flagged Reviews: ${flaggedReviews.length}`)

        // Scrape Online Data
        let onlineStats: ReviewStats | null = null
        const warnings: string[] = []

        if (!csvOnly && (url || sourceType === "paste")) {
            if (sourceType === "paste") {
                // Aggregate stats from pasted source
                if (sourceReviews.length > 0) {
                    let pSum = 0
                    let pCount = 0
                    sourceReviews.forEach(r => {
                        let rRating = 0
                        const rRatingKeys = ["rating", "stars", "score", "value", "star"]
                        for (const key of Object.keys(r)) {
                            if (rRatingKeys.some(rk => key.toLowerCase().includes(rk))) {
                                rRating = parseInt(r[key])
                                if (!isNaN(rRating)) break
                            }
                        }
                        if (rRating > 0) {
                            pSum += rRating
                            pCount++
                        }
                    })

                    onlineStats = {
                        total: sourceReviews.length,
                        average: pCount > 0 ? pSum / pCount : 0,
                        stars: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
                    }
                } else {
                    warnings.push("Pasted source was empty or invalid.")
                }
            } else if (url) {
                try {
                    console.log(`[VERIFY] Fetching URL: ${url}`)
                    
                    // Use Playwright for Trustpilot URLs
                    if (isTrustpilotUrl(url)) {
                        console.log('[VERIFY] Detected Trustpilot URL, using Playwright scraper...')
                        const trustpilotStats = await scrapeTrustpilot(url)
                        
                        if (trustpilotStats) {
                            onlineStats = trustpilotStats
                            console.log('[VERIFY] Trustpilot scraping successful')
                        } else {
                            warnings.push("Failed to scrape Trustpilot data. The page structure may have changed.")
                        }
                    } else {
                        // Fallback to cheerio for other URLs
                        const response = await fetch(url, {
                            headers: {
                                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                            }
                        })

                        console.log(`[VERIFY] Response Status: ${response.status}`)

                        if (!response.ok) {
                            if (response.status === 403 || response.status === 429) {
                                warnings.push("Online verification blocked by source (403/429). Try again later.")
                            } else if (response.status === 404) {
                                warnings.push("Source URL not found (404). Please check the link.")
                            } else {
                                warnings.push(`Online verification failed (Status: ${response.status}).`)
                            }
                            throw new Error(`Failed to fetch URL: ${response.statusText}`)
                        }

                        const html = await response.text()
                        const $ = cheerio.load(html)

                        console.log(`[VERIFY] HTML loaded. Length: ${html.length}`)

                        // Generic scraping logic
                        const jsonLdScripts = $('script[type="application/ld+json"]')
                        let foundData = false

                        jsonLdScripts.each((_, element) => {
                            try {
                                const data = JSON.parse($(element).html() || "{}")
                                if (data["@type"] === "Product" || data["@type"] === "Organization" || data["@type"] === "LocalBusiness") {
                                    if (data.aggregateRating) {
                                        const ratingValue = parseFloat(data.aggregateRating.ratingValue)
                                        const reviewCount = parseInt(data.aggregateRating.reviewCount)

                                        if (!isNaN(ratingValue) && !isNaN(reviewCount)) {
                                            console.log(`[VERIFY] Found JSON-LD AggregateRating: ${ratingValue} stars, ${reviewCount} reviews`)

                                            onlineStats = {
                                                total: reviewCount,
                                                average: ratingValue,
                                                stars: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
                                            } as ReviewStats
                                            foundData = true
                                            return false
                                        }
                                    }
                                }
                            } catch (e) {
                                console.error("[VERIFY] Error parsing JSON-LD:", e)
                            }
                        })

                        if (!foundData) {
                            warnings.push("Could not extract review data from the provided URL. The site structure might be unsupported.")
                        }
                    }
                } catch (error) {
                    console.error("[VERIFY] Scraping failed:", error)
                }
            }
        } else {
            warnings.push("Online verification skipped (CSV only mode).")
        }

        // Compare and Verify (Refined)
        let matchCount = 0
        let missingCount = 0
        const missingReviews: any[] = []

        if (onlineStats) {
            // 1. Check total count discrepancy
            const countDiff = Math.abs(onlineStats.total - csvStats.total)
            const countDiffPercent = countDiff / (onlineStats.total || 1)

            if (countDiffPercent > 0.1) {
                warnings.push(`Significant discrepancy in review counts (${csvStats.total} vs ${onlineStats.total} online).`)
            }

            // 2. Check average rating discrepancy
            const ratingDiff = Math.abs(onlineStats.average - csvStats.average)
            if (ratingDiff > 0.5) {
                warnings.push(`Average rating differs significantly (${csvStats.average.toFixed(1)} vs ${onlineStats.average.toFixed(1)} online).`)
            }

            // 3. Identify Missing Reviews (if source rows available)
            if (sourceReviews.length > 0) {
                sourceReviews.forEach(sr => {
                    const srContent = sr.content || sr.text || sr.body || ""
                    if (srContent && !contentMap.has(srContent.trim())) {
                        missingCount++
                        missingReviews.push({
                            id: sr.id || `src-${missingReviews.length + 1}`,
                            content: srContent.substring(0, 100) + "...",
                            author: sr.author || "Unknown"
                        })
                    }
                })
                matchCount = sourceReviews.length - missingCount
            } else {
                // Fallback to purely number-based if no individual source reviews found (e.g. from scraping total count only)
                missingCount = Math.max(0, onlineStats.total - csvStats.total)
                matchCount = Math.min(onlineStats.total, csvStats.total)
            }
        }

        // Calculate Score (0-100)
        let score = 100
        const scoreBreakdown: string[] = []

        if (warnings.length > 0 && !csvOnly) {
            const penalty = Math.min(30, 10 * warnings.length)
            score -= penalty
            scoreBreakdown.push(`-${penalty} pts: ${warnings.length} warning(s) found during verification`)
        }

        if (flaggedReviews.length > 0) {
            const penalty = Math.min(30, 5 * flaggedReviews.length)
            score -= penalty
            scoreBreakdown.push(`-${penalty} pts: ${flaggedReviews.length} suspicious review(s) flagged`)
        }

        if (missingCount > 0) {
            const penalty = Math.min(30, Math.round((missingCount / (onlineStats?.total || 1)) * 50))
            score -= penalty
            scoreBreakdown.push(`-${penalty} pts: ${missingCount} reviews missing compared to online source`)
        }

        // Adjust score logic for CSV only mode
        if (csvOnly) {
            // Reset and recalculate for CSV only
            score = 100
            const breakdown: string[] = [] // Local breakdown for CSV only path

            if (flaggedReviews.length > 0) {
                let penalty = 0
                flaggedReviews.forEach(fr => {
                    if (fr.severity === "high") penalty += 25
                    else if (fr.severity === "medium") penalty += 10
                    else penalty += 5
                })
                score -= penalty
                breakdown.push(`-${penalty} pts: ${flaggedReviews.length} suspicious review(s) flagged (Weighted by Severity)`)
            } else {
                breakdown.push("No suspicious reviews found (+100 pts)")
            }

            // Replace main breakdown
            scoreBreakdown.length = 0
            scoreBreakdown.push(...breakdown)
        } else if (score === 100 && scoreBreakdown.length === 0) {
            scoreBreakdown.push("Perfect match! No issues found.")
        }

        score = Math.max(0, Math.round(score))

        const result: VerificationResult = {
            csvStats,
            onlineStats,
            credibilityScore: score,
            matchCount,
            missingCount,
            warnings,
            flaggedReviews,
            missingReviews,
            scoreBreakdown,
            allReviews
        }

        console.log(`[VERIFY] Verification complete. Score: ${score}`)
        return NextResponse.json(result)
    } catch (error) {
        console.error("[VERIFY] Internal Error:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}
