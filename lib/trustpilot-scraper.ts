import { chromium } from 'playwright'

export interface TrustpilotStats {
    total: number
    average: number
    stars: {
        1: number
        2: number
        3: number
        4: number
        5: number
    }
}

export async function scrapeTrustpilot(url: string): Promise<TrustpilotStats | null> {
    let browser
    
    try {
        console.log('[TRUSTPILOT] Launching browser...')
        browser = await chromium.launch({ headless: true })
        const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        })
        const page = await context.newPage()
        
        console.log(`[TRUSTPILOT] Navigating to ${url}`)
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })
        
        // Wait for page to load - try multiple selectors
        try {
            await page.waitForSelector('.styles_ratingDistribution__JrEa8, [data-rating-distribution-root], .styles_trustScore__MVJJI', { timeout: 15000 })
        } catch (e) {
            console.log('[TRUSTPILOT] Primary selectors not found, waiting for page load...')
            await page.waitForLoadState('networkidle', { timeout: 10000 })
        }
        
        console.log('[TRUSTPILOT] Extracting data...')
        
        // Extract the TrustScore (average rating) - try multiple selectors
        let average = 0
        const trustScoreSelectors = [
            '.styles_trustScore__MVJJI',
            '[data-trust-score]',
            'p[class*="trustScore"]',
            'p[class*="TrustScore"]'
        ]
        
        for (const selector of trustScoreSelectors) {
            try {
                const element = await page.locator(selector).first()
                if (await element.count() > 0) {
                    const trustScore = await element.textContent()
                    average = trustScore ? parseFloat(trustScore.trim()) : 0
                    if (average > 0) {
                        console.log(`[TRUSTPILOT] Found TrustScore: ${average} using selector: ${selector}`)
                        break
                    }
                }
            } catch (e) {
                continue
            }
        }
        
        // Extract total review count - try multiple selectors
        let total = 0
        const reviewCountSelectors = [
            '.styles_reviewCount__NXlel',
            '[data-review-count]',
            'p[class*="reviewCount"]',
            'p[class*="ReviewCount"]'
        ]
        
        for (const selector of reviewCountSelectors) {
            try {
                const element = await page.locator(selector).first()
                if (await element.count() > 0) {
                    const reviewCountText = await element.textContent()
                    const reviewCountMatch = reviewCountText?.match(/[\d,]+/)
                    total = reviewCountMatch ? parseInt(reviewCountMatch[0].replace(/,/g, '')) : 0
                    if (total > 0) {
                        console.log(`[TRUSTPILOT] Found review count: ${total} using selector: ${selector}`)
                        break
                    }
                }
            } catch (e) {
                continue
            }
        }
        
        // Extract star distribution
        const stars = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
        
        try {
            // Get all distribution rows - try multiple approaches
            const distributionRows = await page.locator('[data-star-rating], .rating-distribution-row_row__TH3OE').all()
            
            console.log(`[TRUSTPILOT] Found ${distributionRows.length} distribution rows`)
            
            for (const row of distributionRows) {
                try {
                    // Get star rating attribute
                    const starRating = await row.getAttribute('data-star-rating')
                    
                    // Try to get the bar value element with a shorter timeout
                    const barElement = row.locator('.rating-distribution-row_barValue__iFje4, [class*="barValue"]').first()
                    
                    // Check if element exists before trying to get attribute
                    if (await barElement.count() > 0) {
                        const barValue = await barElement.getAttribute('style', { timeout: 2000 })
                        
                        if (starRating && barValue) {
                            const widthMatch = barValue.match(/width:\s*([\d.]+)%/)
                            const percentage = widthMatch ? parseFloat(widthMatch[1]) : 0
                            const count = Math.round((percentage / 100) * total)
                            
                            const starMap: { [key: string]: keyof typeof stars } = {
                                'five': 5,
                                'four': 4,
                                'three': 3,
                                'two': 2,
                                'one': 1
                            }
                            
                            const starNum = starMap[starRating]
                            if (starNum) {
                                stars[starNum] = count
                                console.log(`[TRUSTPILOT] ${starNum}-star: ${count} reviews (${percentage.toFixed(1)}%)`)
                            }
                        }
                    }
                } catch (rowError) {
                    console.log(`[TRUSTPILOT] Error processing row, skipping:`, rowError.message)
                    continue
                }
            }
        } catch (distError) {
            console.log('[TRUSTPILOT] Could not extract star distribution:', distError.message)
        }
        
        // If we got at least the basic stats, return them
        if (average > 0 && total > 0) {
            console.log(`[TRUSTPILOT] Successfully extracted: ${total} reviews, ${average} average rating`)
            
            return {
                total,
                average,
                stars
            }
        } else {
            console.log('[TRUSTPILOT] Failed to extract minimum required data (average or total)')
            return null
        }
        
    } catch (error) {
        console.error('[TRUSTPILOT] Scraping failed:', error)
        return null
    } finally {
        if (browser) {
            await browser.close()
        }
    }
}

export function isTrustpilotUrl(url: string): boolean {
    return url.includes('trustpilot.com')
}
