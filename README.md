# Cognitive Bias Analyzer

A web tool that uses AI to identify potential cognitive biases in written analysis, based on the Swiss Federal Intelligence Service's Cognitive Biases Handbook (2024).

## Features

- **AI-Powered Analysis**: Uses Claude AI to detect patterns associated with 18 documented cognitive biases
- **Structured Reports**: Provides specific passages, explanations, and actionable countermeasures
- **Reference Guide**: Complete catalog of all 18 biases with descriptions and countermeasures
- **Privacy-First**: Users bring their own API key; nothing is stored on your servers
- **Zero Cost to Operate**: GitHub + Vercel free tier = $0/month hosting

## How It Works

1. Users enter their own Anthropic API key (stored only in their browser)
2. They paste text they want to analyze
3. The app sends the text directly from their browser to Anthropic's API
4. Results are displayed with bias findings, strengths, and reflection questions

## Deployment (5 minutes)

### Step 1: Create GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Name it `cognitive-bias-analyzer`
3. Keep it public (required for free Vercel hosting)
4. Don't initialize with README (we have one)

### Step 2: Upload Files

**Option A: GitHub Web Interface**
1. Click "uploading an existing file" on your empty repo
2. Drag and drop all files from this package, preserving folder structure:
   ```
   cognitive-bias-analyzer/
   ├── app/
   │   ├── globals.css
   │   ├── layout.tsx
   │   └── page.tsx
   ├── components/
   │   └── BiasAnalyzer.tsx
   ├── public/
   ├── package.json
   ├── next.config.js
   ├── tailwind.config.js
   ├── postcss.config.js
   ├── tsconfig.json
   ├── .gitignore
   └── README.md
   ```
3. Commit the files

**Option B: Git Command Line**
```bash
cd cognitive-bias-analyzer
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/cognitive-bias-analyzer.git
git push -u origin main
```

### Step 3: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click "Add New Project"
3. Import your `cognitive-bias-analyzer` repository
4. Keep all default settings (Vercel auto-detects Next.js)
5. Click "Deploy"
6. Wait ~2 minutes for build to complete

### Step 4: Get Your URL

Once deployed, Vercel gives you a URL like:
```
https://cognitive-bias-analyzer-abc123.vercel.app
```

You can also add a custom domain in Vercel settings if desired.

## No Environment Variables Needed

This is a BYOK (Bring Your Own Key) app. Users provide their own Anthropic API key, which is stored only in their browser's localStorage. You don't need to configure anything on Vercel.

## User Experience

When users visit your site:

1. They'll see an "API key required" notice on the Analyze tab
2. The Setup tab walks them through getting an API key from Anthropic
3. Once they enter a valid key, it's saved in their browser
4. They can analyze as many texts as they want
5. Typical cost: $0.01-0.02 per analysis (billed to their Anthropic account)

## Framework Attribution

- **Framework**: Swiss Federal Intelligence Service, "Cognitive Biases Handbook" (2024)
- **Analysis Engine**: Anthropic Claude AI
- **Theoretical Foundation**: Daniel Kahneman, "Thinking, Fast and Slow" (2011)

## Tech Stack

- Next.js 14
- React 18
- Tailwind CSS
- TypeScript
- Client-side Anthropic API calls

## License

MIT License - feel free to modify and use as you wish.
