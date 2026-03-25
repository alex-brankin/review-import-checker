# Review Verification App

A Next.js application that helps validate e-commerce reviews by cross-referencing CSV uploads with online data sources.

## Features

- **CSV Upload**: Drag-and-drop interface for uploading review CSVs
- **Online Verification**: Scrape review platforms (Trustpilot, Google Reviews, Yelp) to get real stats
- **Trustpilot Scraping**: Uses Playwright for robust, dynamic content scraping from Trustpilot
- **Suspicious Detection**: Automatically flag reviews with:
  - Duplicate content (with reference to original ID)
  - Duplicate emails (low severity)
  - Generic/short content
  - Invalid email formats
  - Generic author names
- **Credibility Score**: 0-100 score based on discrepancies and flagged items
- **CSV-Only Mode**: Analyze CSV data without online verification
- **Detailed Breakdown**: See exactly why points were deducted from the credibility score

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4
- **UI Components**: Lucide React
- **Libraries**: 
  - papaparse (CSV parsing)
  - playwright (Browser automation for Trustpilot scraping)
  - cheerio (Web scraping for other platforms)
  - clsx & tailwind-merge (Class utilities)

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Install Playwright browsers:
```bash
npx playwright install chromium
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Deployment

### Vercel (Recommended for Next.js)

**Note**: Playwright requires additional setup for serverless environments.

1. Install the `@vercel/og` package for serverless functions:
```bash
npm install @vercel/og
```

2. Add to your `vercel.json`:
```json
{
  "functions": {
    "app/api/**/*.ts": {
      "memory": 1024,
      "maxDuration": 60
    }
  }
}
```

3. For Playwright in production, consider using:
   - **Browserless.io** (managed browser service)
   - **Bright Data** (web scraping API)
   - Or deploy to a platform with full Node.js support like Railway, Render, or Fly.io

### Alternative: Railway / Render / Fly.io

These platforms support full Docker containers and Playwright out of the box.

**Dockerfile example**:
```dockerfile
FROM node:18-slim

# Install Playwright dependencies
RUN apt-get update && apt-get install -y \
    libnss3 \
    libnspr4 \
    libdbus-1-3 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2

WORKDIR /app
COPY package*.json ./
RUN npm install
RUN npx playwright install chromium --with-deps

COPY . .
RUN npm run build

CMD ["npm", "start"]
```

### Environment Variables

No environment variables required for basic functionality. If using a managed browser service, add:
```
BROWSERLESS_API_KEY=your_api_key
BROWSERLESS_URL=wss://chrome.browserless.io?token=your_api_key
```

## CSV Format

Your CSV should include columns for:
- **Rating/Stars**: Numeric rating (1-5)
- **Content/Review/Text**: Review text content
- **Author/Name/User**: Reviewer name
- **Email**: Reviewer email (optional)
- **Title/Subject**: Review title (optional)
- **ID**: Unique identifier (optional)

## How It Works

1. **Upload CSV**: Upload your review data
2. **Provide URL** (optional): Enter the source URL (e.g., Trustpilot page) or use CSV-only mode
3. **Verification**: The app will:
   - Parse your CSV data
   - Calculate statistics (total, average, star distribution)
   - Detect suspicious patterns
   - Scrape online data (if URL provided)
   - Compare CSV vs online stats
   - Calculate credibility score
4. **Review Results**: See detailed breakdown with flagged reviews and score explanation

## Trustpilot Scraping

The app uses **Playwright** to scrape Trustpilot pages dynamically. It extracts:
- Total review count
- Average rating (TrustScore)
- Star distribution (1-5 stars with percentages)

The scraper targets the specific HTML structure:
```html
<div class="styles_ratingDistribution__JrEa8">
  <p class="styles_trustScore__MVJJI">3.2</p>
  <p class="styles_reviewCount__NXlel">175 reviews</p>
  <!-- Star distribution bars -->
</div>
```

## Credibility Scoring

- Starts at 100 points
- **-10 pts per warning**: Discrepancies between CSV and online data
- **-5 pts per flagged review**: Suspicious reviews detected
- **Up to -20 pts**: Missing reviews compared to online source

In CSV-only mode:
- **-10 pts per flagged review**: Suspicious reviews detected
- **100 pts**: No issues found

## Suspicious Review Detection

- **High Severity**: Duplicate review text, invalid email format
- **Medium Severity**: Extremely short content, generic content
- **Low Severity**: Duplicate emails, generic author names

## Performance Considerations

- Playwright launches a headless browser which takes 2-5 seconds
- Scraping a Trustpilot page typically takes 5-10 seconds total
- Consider implementing caching for repeated requests
- Rate limiting recommended for production use

## License

MIT
