# GitHub Actions Permissions Guide

## Issue: "Resource not accessible by integration"

This error occurs when GitHub Actions tries to access resources that require specific permissions that aren't granted by default.

## Solution 1: Use Workflow Permissions (Recommended)

The workflow has been updated with explicit permissions:

```yaml
permissions:
  contents: read
  issues: write
  pull-requests: write
  actions: read
  checks: write
```

This should resolve the permission issues for:
- Creating PR comments
- Creating commit comments
- Accessing workflow artifacts

## Solution 2: Use Personal Access Token (PAT)

If you still encounter permission issues, you can use a Personal Access Token:

### Step 1: Create a PAT
1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate a new token with these scopes:
   - `repo` (full repository access)
   - `workflow` (workflow access)

### Step 2: Add PAT to Repository Secrets
1. Go to your repository Settings → Secrets and variables → Actions
2. Create a new secret named `PAT_TOKEN`
3. Paste your PAT as the value

### Step 3: Update Workflow (Alternative)
If you want to use PAT instead of GITHUB_TOKEN, replace the problematic steps with:

```yaml
- name: Comment deployment status
  if: github.event_name == 'push' && github.ref == 'refs/heads/main'
  uses: actions/github-script@v7
  with:
    github-token: ${{ secrets.PAT_TOKEN }}
    script: |
      // ... your script here
```

## Solution 3: Repository Settings

Ensure your repository allows GitHub Actions to:
1. Go to repository Settings → Actions → General
2. Under "Workflow permissions", select "Read and write permissions"
3. Check "Allow GitHub Actions to create and approve pull requests"

## Current Implementation

The current workflow includes:
- ✅ Explicit permissions declaration
- ✅ Error handling for permission issues
- ✅ Fallback to workflow summary if commit comments fail
- ✅ Graceful degradation

## Testing the Fix

To test if the permissions are working:
1. Push a commit to the `main` branch
2. Check the workflow run logs
3. Look for either:
   - "✅ Commit comment created successfully" (success)
   - "⚠️ Could not create commit comment" (fallback to summary)

## Troubleshooting

If you still see permission errors:
1. Check repository settings for workflow permissions
2. Verify the PAT has correct scopes (if using PAT)
3. Ensure the workflow file is in the correct branch
4. Check GitHub's status page for any service issues 