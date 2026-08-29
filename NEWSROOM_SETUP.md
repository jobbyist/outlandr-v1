# Outlandr Newsroom Setup Guide

This document provides instructions for initializing the newsroom with the first articles and setting up the daily cron job.

## Prerequisites

Ensure the following are configured in Lovable/Supabase secrets:

- `NEWSROOM_CRON_SECRET` - A secure secret key for authenticating cron requests
- `UNSPLASH_ACCESS_KEY` - Unsplash API key for fetching article images
- Firecrawl API credentials (configured in Lovable)
- Gemini API credentials for article generation

## Generate Initial Articles

To generate the first 3 articles for your newsroom:

### Option 1: Using curl

```bash
# Replace YOUR_SECRET with your NEWSROOM_CRON_SECRET value
# Replace YOUR_DOMAIN with your deployment domain

curl -X POST https://YOUR_DOMAIN/api/public/newsroom/generate \
  -H "Content-Type: application/json" \
  -H "x-cron-secret: YOUR_SECRET"
```

Run this command **3 times** to generate 3 initial articles.

### Option 2: Using Postman/Insomnia

1. Create a new POST request
2. URL: `https://YOUR_DOMAIN/api/public/newsroom/generate`
3. Add header: `x-cron-secret: YOUR_SECRET`
4. Send the request 3 times

## Schedule Daily Article Generation

The newsroom should generate one new article daily at **17:00 SAST** (South Africa Standard Time).

### Option 1: Cron-job.org (Recommended)

1. Sign up at https://cron-job.org
2. Create a new cron job with these settings:
   - **Title**: Outlandr Newsroom Daily Article
   - **URL**: `https://YOUR_DOMAIN/api/public/newsroom/generate`
   - **Schedule**: Daily at 17:00 (Africa/Johannesburg timezone)
   - **Request Method**: POST
   - **Headers**: Add `x-cron-secret: YOUR_SECRET`

### Option 2: GitHub Actions

Create `.github/workflows/newsroom-cron.yml`:

```yaml
name: Daily Newsroom Article
on:
  schedule:
    - cron: '0 15 * * *'  # 17:00 SAST = 15:00 UTC
jobs:
  generate:
    runs-on: ubuntu-latest
    steps:
      - run: |
          curl -X POST ${{ secrets.NEWSROOM_URL }} \
            -H "x-cron-secret: ${{ secrets.NEWSROOM_SECRET }}"
```

### Option 3: Supabase Edge Function (If Available)

If your Supabase plan supports cron triggers, you can create a scheduled Edge Function that calls the generate endpoint.

## Verification

After generating articles:

1. Visit `https://YOUR_DOMAIN/newsroom` to see the articles
2. Check the `articles` table in Supabase to verify records were created
3. Each article should have:
   - Unique slug
   - Title, excerpt, and body content
   - Image URL with credit attribution
   - Source name and URL
   - Published timestamp

## Troubleshooting

**No articles appear:**
- Check Lovable logs for errors during generation
- Verify all API keys are correctly configured
- Ensure the Firecrawl search is returning results

**Images not displaying:**
- Verify UNSPLASH_ACCESS_KEY is valid
- Check browser console for CORS or loading errors

**Duplicate articles:**
- The system checks for duplicate slugs and will skip if an article already exists
- This is normal behavior to prevent duplicate content
