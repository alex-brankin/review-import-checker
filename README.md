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

### Fly.io (Recommended - Full Playwright Support)

Fly.io fully supports Docker and Playwright with no additional configuration needed.

**Prerequisites:**
- Install Fly CLI: `brew install flyctl` (macOS) or visit https://fly.io/docs/hands-on/install-flyctl/
- Sign up at https://fly.io and add a payment method (free tier available)

**Deploy:**

```bash
# Login to Fly.io
flyctl auth login

# Launch your app (first time)
flyctl launch

# Or deploy using existing fly.toml
flyctl deploy

# Open your deployed app
flyctl open
```

**Configuration:**
- The `fly.toml` file is already configured
- Uses 1GB RAM (sufficient for Playwright)
- Auto-start/stop machines to save costs
- London region (lhr) - change in fly.toml if needed

**Monitoring:**
```bash
# View logs
flyctl logs

# Check app status
flyctl status

# SSH into your app
flyctl ssh console
```

### Vercel (Not Recommended for Playwright)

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
   - Or use Fly.io instead

### Alternative: Railway / Render

These platforms also support full Docker containers and Playwright.

**Railway:**
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

**Render:**
1. Connect your GitHub repo at https://render.com
2. Select "Docker" as the environment
3. Deploy automatically from the Dockerfile

## Environment Variables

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

**Features:**
- Multiple fallback selectors for reliability
- Graceful degradation if star distribution unavailable
- 2-second timeout per element to avoid hangs
- Detailed logging for debugging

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

## Fly.io Costs

- **Free tier**: ~$5/month in free credits
- **Typical usage**: Auto-stop machines mean you only pay when scraping
- **Estimated cost**: $1-5/month for light usage
- **Scale**: Increase RAM/CPU in fly.toml if needed

## License

MIT
