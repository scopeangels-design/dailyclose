# Daily Close KOL Agent

Autonomous Twitter agent that posts daily market close commentary for DailyClose.com.

## Setup

1. Install dependencies:
```bash
cd agent
pnpm install
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your credentials
```

3. Required environment variables:
- `TWITTER_USERNAME` - Your Twitter username
- `TWITTER_PASSWORD` - Your Twitter password  
- `TWITTER_EMAIL` - Your Twitter email
- `ANTHROPIC_API_KEY` - Your Anthropic API key
- `DAILYCLOSE_API_URL` - URL to your market data API

## Running Locally

For development (watches for changes):
```bash
pnpm dev
```

For production:
```bash
pnpm start
```

## How It Works

1. Agent fetches market data from `/api/latest-closes`
2. Analyzes patterns (consecutive closes, correlations, key levels)
3. Posts commentary to Twitter after major closes
4. Engages with replies in character

## Posting Schedule

- BTC/Crypto: After 00:00 UTC close
- US Stocks: After 4pm ET close  
- Weekly summaries: Sundays
- Pattern observations: As noteworthy

## Character Traits

- Analytical but conversational
- Data-driven, uses specific numbers
- Points out patterns and correlations
- No hype, no FUD - just observations
- Never gives financial advice

## Deployment

Can be deployed to:
- VPS (DigitalOcean, AWS, etc.)
- Serverless (with scheduled triggers)
- Local machine (screen/tmux session)

Agent runs as separate process from Next.js app.
