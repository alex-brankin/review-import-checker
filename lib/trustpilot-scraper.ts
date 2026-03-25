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
        
        // Wait for the rating distribution element to load
        await page.waitForSelector('.styles_ratingDistribution__JrEa8, [data-rating-distribution-root]', { timeout: 10000 })
        
        console.log('[TRUSTPILOT] Extracting data...')
        
        // Extract the TrustScore (average rating)
        const trustScore = await page.locator('.styles_trustScore__MVJJI, [data-trust-score]').first().textContent()
        const average = trustScore ? parseFloat(trustScore.trim()) : 0
        
        // Extract total review count
        const reviewCountText = await page.locator('.styles_reviewCount__NXlel, [data-review-count]').first().textContent()
        const reviewCountMatch = reviewCountText?.match(/[\d,]+/)
        const total = reviewCountMatch ? parseInt(reviewCountMatch[0].replace(/,/g, '')) : 0
        
        // Extract star distribution percentages from the bar widths
        const stars = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
        
        // Get all distribution rows
        const distributionRows = await page.locator('[data-star-rating]').all()
        
        for (const row of distributionRows) {
            const starRating = await row.getAttribute('data-star-rating')
            const barValue = await row.locator('.rating-distribution-row_barValue__iFje4').first().getAttribute('style')
            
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
                }
            }
        }
        
        console.log(`[TRUSTPILOT] Successfully extracted: ${total} reviews, ${average} average rating`)
        
        return {
            total,
            average,
            stars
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
