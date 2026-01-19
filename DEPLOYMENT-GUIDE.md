# Cognitive Bias Analyzer — Deployment Guide

Complete step-by-step instructions for deploying this app using GitHub and Vercel.

**Total time:** 15-20 minutes  
**Cost:** $0 (free tiers)  
**Technical skill required:** None — just follow the steps

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Create a GitHub Account](#2-create-a-github-account)
3. [Create a New Repository](#3-create-a-new-repository)
4. [Upload Your Files to GitHub](#4-upload-your-files-to-github)
5. [Create a Vercel Account](#5-create-a-vercel-account)
6. [Deploy to Vercel](#6-deploy-to-vercel)
7. [Test Your Live App](#7-test-your-live-app)
8. [Optional: Custom Domain](#8-optional-custom-domain)
9. [Troubleshooting](#9-troubleshooting)

---

## 1. Prerequisites

Before you begin, make sure you have:

- [ ] The `cognitive-bias-analyzer.zip` file downloaded and unzipped
- [ ] A valid email address
- [ ] About 15-20 minutes of uninterrupted time

**What's in the unzipped folder:**
```
cognitive-bias-analyzer/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   └── BiasAnalyzer.tsx
├── public/
│   └── .gitkeep
├── .gitignore
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

---

## 2. Create a GitHub Account

*Skip this section if you already have a GitHub account.*

### Step 2.1: Go to GitHub
1. Open your browser
2. Navigate to **https://github.com**

### Step 2.2: Sign Up
1. Click the **"Sign up"** button (top right)
2. Enter your email address
3. Create a password
4. Choose a username (this will be visible in your repository URL)
   - Example: `robertmerlo` → your repos will be at `github.com/robertmerlo/...`
5. Complete the CAPTCHA verification
6. Click **"Create account"**

### Step 2.3: Verify Your Email
1. Check your email inbox for a message from GitHub
2. Click the verification link
3. You're now logged into GitHub

---

## 3. Create a New Repository

A "repository" (or "repo") is where your code will live on GitHub.

### Step 3.1: Start a New Repository
1. Click the **"+"** icon in the top-right corner of GitHub
2. Select **"New repository"**

### Step 3.2: Configure Your Repository
Fill in the following:

| Field | What to Enter |
|-------|---------------|
| **Repository name** | `cognitive-bias-analyzer` |
| **Description** | `Identify cognitive biases in written analysis using the Swiss FIS framework` |
| **Visibility** | Select **Public** (required for free Vercel hosting) |
| **Initialize this repository** | Leave ALL checkboxes UNCHECKED ⚠️ |

> ⚠️ **Important:** Do NOT check "Add a README file" or any other initialization option. We're uploading our own files.

### Step 3.3: Create the Repository
1. Click the green **"Create repository"** button
2. You'll see a page with setup instructions — leave this tab open

---

## 4. Upload Your Files to GitHub

### Method A: Upload via Web Browser (Easiest)

#### Step 4.1: Open the Upload Interface
1. On your new repository page, look for the text that says:  
   *"uploading an existing file"* (it's a clickable link)
2. Click that link
3. You'll see a page that says "Drag files here to add them to your repository"

#### Step 4.2: Prepare Your Files
1. Open the `cognitive-bias-analyzer` folder on your computer
2. Select ALL files and folders inside:
   - `app/` (folder)
   - `components/` (folder)
   - `public/` (folder)
   - `.gitignore`
   - `next.config.js`
   - `package.json`
   - `postcss.config.js`
   - `README.md`
   - `tailwind.config.js`
   - `tsconfig.json`

#### Step 4.3: Upload the Files
1. Drag ALL selected files and folders into the browser upload area
2. Wait for all files to upload (you'll see them listed)
3. Verify the folder structure looks correct:
   ```
   app/
   components/
   public/
   .gitignore
   next.config.js
   package.json
   ...etc
   ```

#### Step 4.4: Commit Your Files
1. Scroll down to "Commit changes"
2. In the commit message field, type: `Initial commit`
3. Keep "Commit directly to the main branch" selected
4. Click the green **"Commit changes"** button

#### Step 4.5: Verify Upload
1. You should now see your files listed in the repository
2. Click on the `app` folder to verify `page.tsx` is inside
3. Click on the `components` folder to verify `BiasAnalyzer.tsx` is inside

---

### Method B: Upload via Git Command Line (Alternative)

*Only use this method if you're comfortable with terminal/command line.*

#### Step 4B.1: Open Terminal
- **Mac:** Open Terminal (Applications → Utilities → Terminal)
- **Windows:** Open Command Prompt or Git Bash

#### Step 4B.2: Navigate to Your Folder
```bash
cd ~/Downloads/cognitive-bias-analyzer
```
(Adjust the path to wherever you unzipped the file)

#### Step 4B.3: Initialize and Push
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/cognitive-bias-analyzer.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

---

## 5. Create a Vercel Account

Vercel is the hosting platform that will run your app for free.

### Step 5.1: Go to Vercel
1. Open a new browser tab
2. Navigate to **https://vercel.com**

### Step 5.2: Sign Up with GitHub
1. Click **"Start Deploying"** or **"Sign Up"**
2. Click **"Continue with GitHub"**
3. Authorize Vercel to access your GitHub account
4. You're now logged into Vercel

---

## 6. Deploy to Vercel

### Step 6.1: Add a New Project
1. From your Vercel dashboard, click **"Add New..."**
2. Select **"Project"**

### Step 6.2: Import Your Repository
1. You'll see a list of your GitHub repositories
2. Find `cognitive-bias-analyzer`
3. Click the **"Import"** button next to it

> **Don't see your repository?** Click "Adjust GitHub App Permissions" and grant Vercel access to the repository.

### Step 6.3: Configure Project Settings
Vercel will auto-detect that this is a Next.js project. You should see:

| Setting | Value (Auto-detected) |
|---------|----------------------|
| **Framework Preset** | Next.js |
| **Root Directory** | `./` |
| **Build Command** | `next build` |
| **Output Directory** | `.next` |

**You don't need to change anything.** The defaults are correct.

### Step 6.4: Environment Variables
**No environment variables are needed.** This is a BYOK (Bring Your Own Key) app — users enter their own API keys.

Leave this section empty.

### Step 6.5: Deploy
1. Click the **"Deploy"** button
2. Wait for the build to complete (usually 1-2 minutes)
3. You'll see a progress log showing the build steps

### Step 6.6: Build Success
When complete, you'll see:
- 🎉 **"Congratulations!"** message
- A preview of your live site
- Your production URL (e.g., `cognitive-bias-analyzer-abc123.vercel.app`)

---

## 7. Test Your Live App

### Step 7.1: Open Your App
1. Click the preview image or the URL to open your live app
2. You should see the Cognitive Bias Analyzer homepage

### Step 7.2: Test Each Tab
Walk through each section to verify everything works:

| Tab | What to Check |
|-----|---------------|
| **Analyze Text** | Text area loads, sample text buttons work |
| **Bias Reference** | All 18 biases listed, expandable cards work |
| **Quick Reference** | Grid displays, Print button visible |
| **Setup** | API key input field appears, instructions display |
| **About** | All sections render (Why/How/What, Disclaimer, Attribution, etc.) |

### Step 7.3: Test the Full Flow
1. Go to the **Setup** tab
2. If you have an Anthropic API key, enter it and click "Save & Test"
3. Go to the **Analyze Text** tab
4. Click "Strategic Memo" to load sample text
5. Click **"Analyze for Biases"**
6. Verify you receive analysis results

### Step 7.4: Test on Mobile
1. Open your app URL on your phone
2. Verify the layout is responsive and readable
3. Test navigation between tabs

---

## 8. Optional: Custom Domain

By default, your app URL will be something like:
```
cognitive-bias-analyzer-abc123.vercel.app
```

If you want a custom domain (e.g., `biasanalyzer.com`), follow these steps:

### Step 8.1: Purchase a Domain
- Use a registrar like Namecheap, Google Domains, or GoDaddy
- Typical cost: $10-15/year for a `.com`

### Step 8.2: Add Domain to Vercel
1. In Vercel, go to your project dashboard
2. Click **"Settings"** → **"Domains"**
3. Enter your domain name and click **"Add"**
4. Vercel will show you DNS records to configure

### Step 8.3: Configure DNS
1. Go to your domain registrar's DNS settings
2. Add the records Vercel provides (usually an A record or CNAME)
3. Wait for DNS propagation (can take up to 48 hours, usually faster)

### Step 8.4: Verify
1. Once DNS propagates, your custom domain will show as "Valid" in Vercel
2. Vercel automatically provisions an SSL certificate (https://)

---

## 9. Troubleshooting

### Problem: "Repository not found" in Vercel

**Cause:** Vercel doesn't have permission to access your GitHub repo.

**Fix:**
1. In Vercel, go to Settings → Git
2. Click "Adjust GitHub App Permissions"
3. Grant access to the `cognitive-bias-analyzer` repository
4. Return to Vercel and try importing again

---

### Problem: Build fails with error

**Cause:** Usually a file upload issue.

**Fix:**
1. Check that all folders were uploaded correctly
2. Verify `package.json` exists in the root (not inside another folder)
3. In GitHub, the structure should be:
   ```
   cognitive-bias-analyzer/          ← repository root
   ├── app/
   ├── components/
   ├── package.json                  ← must be here, not nested
   └── ...
   ```
4. If files are nested incorrectly, delete the repo and re-upload

---

### Problem: App loads but API calls fail

**Cause:** Usually a CORS or API key issue.

**Fix:**
1. Verify your Anthropic API key is valid at https://console.anthropic.com
2. Make sure you have billing set up (API won't work without it)
3. Check browser console (F12 → Console) for specific error messages

---

### Problem: "Invalid API key" error

**Cause:** The API key was entered incorrectly or hasn't been activated.

**Fix:**
1. Go to https://console.anthropic.com/settings/keys
2. Create a new API key
3. Copy it carefully (you only see it once)
4. Paste into the app's Setup tab
5. Make sure no extra spaces were copied

---

### Problem: Page shows "404 Not Found"

**Cause:** The `app/page.tsx` file is missing or in the wrong location.

**Fix:**
1. In GitHub, verify `app/page.tsx` exists
2. If missing, re-upload the files
3. In Vercel, click "Redeploy" to rebuild

---

## You're Done! 🎉

Your Cognitive Bias Analyzer is now live. Here's what you have:

| What | Where |
|------|-------|
| **Live App** | `https://cognitive-bias-analyzer-[your-id].vercel.app` |
| **Source Code** | `https://github.com/[your-username]/cognitive-bias-analyzer` |
| **Deployment Dashboard** | `https://vercel.com/[your-username]/cognitive-bias-analyzer` |

### Next Steps

1. **Share your URL** on LinkedIn or with colleagues
2. **Bookmark your Vercel dashboard** for future updates
3. **Star your own repo** on GitHub (helps you find it later)

---

## Making Updates Later

If you need to change something in the future:

1. Edit the file in GitHub (click the file → pencil icon → edit → commit)
2. Vercel will automatically detect the change
3. A new deployment will start within seconds
4. Your live site updates automatically (usually within 1-2 minutes)

---

## Questions or Issues?

Connect with Robert Merlo on LinkedIn:  
https://www.linkedin.com/in/robertmerlo/

---

*This guide was created for the Cognitive Bias Analyzer project. Last updated: January 2026.*
