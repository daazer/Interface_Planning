# GitHub Repository Setup

## Step 1: Create GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the "+" icon in the top right corner
3. Select "New repository"
4. Repository name: `ub_masse_salariale_interface`
5. Description: "UB Masse Salariale Interface - Salary report management system"
6. Set to Public or Private (your choice)
7. **DO NOT** initialize with README, .gitignore, or license (we already have these)
8. Click "Create repository"

## Step 2: Push to GitHub

After creating the repository, run these commands in your terminal:

```bash
# Add the GitHub repository as remote origin
git remote add origin https://github.com/YOUR_USERNAME/ub_masse_salariale_interface.git

# Push the code to GitHub
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

## Step 3: Verify Upload

1. Go to your repository on GitHub
2. Verify all files are uploaded
3. Check that the repository structure looks correct

## Alternative: Using GitHub CLI

If you have GitHub CLI installed:

```bash
# Create repository and push in one command
gh repo create ub_masse_salariale_interface --public --source=. --remote=origin --push
```

## Next Steps

After pushing to GitHub, you can deploy on your server using the instructions in `DEPLOYMENT.md`.
