# Setting Up GitHub Repository for Bark Wallet Frontend

This guide will help you create a GitHub repository and push the frontend code to it.

## Option 1: Create Repository via GitHub Web Interface (Recommended)

### Step 1: Create the Repository on GitHub

1. Go to https://github.com/new
2. Fill in the repository details:
   - **Repository name**: `bark-wallet-frontend` (or your preferred name)
   - **Description**: "Frontend for Bark Wallet - Ark protocol wallet interface"
   - **Visibility**: Choose Public or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
3. Click "Create repository"

### Step 2: Add GitHub Remote

After creating the repository, GitHub will show you the repository URL. Use one of these commands:

**For HTTPS:**
```bash
cd /home/owner/bark-wallet-frontend
git remote add github https://github.com/YOUR_USERNAME/bark-wallet-frontend.git
```

**For SSH (if you have SSH keys set up):**
```bash
cd /home/owner/bark-wallet-frontend
git remote add github git@github.com:YOUR_USERNAME/bark-wallet-frontend.git
```

Replace `YOUR_USERNAME` with your GitHub username.

### Step 3: Push to GitHub

```bash
# Push the current branch to GitHub
git push github initial

# Or if you want to push to main/master:
git checkout -b main
git push github main
```

## Option 2: Create Repository via GitHub CLI (gh)

If you have GitHub CLI installed:

```bash
cd /home/owner/bark-wallet-frontend
gh repo create bark-wallet-frontend --public --source=. --remote=github --push
```

## Option 3: Keep Both GitLab and GitHub

You can keep both remotes and push to both:

```bash
# Push to GitLab (existing)
git push origin initial

# Push to GitHub (new)
git push github initial
```

Or push to both at once:
```bash
git remote set-url --add --push origin https://gitlab.com/HalFinneyIsMyHomeBoy/bark-wallet-frontend.git
git remote set-url --add --push origin https://github.com/YOUR_USERNAME/bark-wallet-frontend.git
git push origin initial
```

## Current Remote Configuration

Your current remotes:
- **origin**: GitLab (`https://gitlab.com/HalFinneyIsMyHomeBoy/bark-wallet-frontend.git`)

After adding GitHub, you'll have:
- **origin**: GitLab
- **github**: GitHub

## Verify Setup

After pushing, verify with:

```bash
git remote -v
```

You should see both remotes listed.

## Quick Setup Script

A helper script is available at `/home/owner/bark-wallet-frontend/setup_github.sh` that will guide you through the process.

