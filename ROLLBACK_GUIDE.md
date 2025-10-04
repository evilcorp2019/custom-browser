# Rollback & Undo Guide

## Scenario 1: Undo Local Changes (Before Commit)

### Undo changes to a specific file
```bash
git checkout -- filename.js
```

### Undo all local changes
```bash
git reset --hard HEAD
```

### Unstage files (keep changes)
```bash
git reset HEAD filename.js    # Specific file
git reset HEAD                 # All files
```

---

## Scenario 2: Undo Last Commit (Not Pushed Yet)

### Undo commit but keep changes
```bash
git reset --soft HEAD~1
```
Your files stay modified, commit is removed

### Undo commit and discard changes
```bash
git reset --hard HEAD~1
```
⚠️ Warning: This deletes your changes permanently!

### Undo multiple commits
```bash
git reset --soft HEAD~3    # Undo last 3 commits, keep changes
git reset --hard HEAD~3    # Undo last 3 commits, delete changes
```

---

## Scenario 3: Undo After Pushing to GitHub

### Option A: Revert (Recommended - Safe)
Creates a new commit that undoes changes:
```bash
git revert HEAD              # Revert last commit
git revert commit-hash       # Revert specific commit
git push
```

### Option B: Force Push (Dangerous - Rewrites History)
```bash
git reset --hard HEAD~1      # Undo locally
git push --force             # Force push to GitHub
```
⚠️ Warning: Only use if you're the only one working on the repo!

---

## Scenario 4: Delete Everything and Start Over

### Delete local repository
```bash
cd /Users/rushabhshah/Desktop
rm -rf browser
```

### Delete GitHub repository
```bash
cd /Users/rushabhshah/Desktop/browser
gh repo delete evilcorp2019/custom-browser --yes
```

Or manually:
1. Go to https://github.com/evilcorp2019/custom-browser/settings
2. Scroll to "Danger Zone"
3. Click "Delete this repository"
4. Type repository name to confirm

---

## Scenario 5: Restore to Specific Commit

### View commit history
```bash
git log --oneline
```

### Go back to specific commit
```bash
git checkout commit-hash     # View old state
git checkout main            # Return to current
```

### Permanently reset to old commit
```bash
git reset --hard commit-hash
git push --force             # Update GitHub
```

---

## Scenario 6: Create a Backup Branch

Before making risky changes:
```bash
git branch backup            # Create backup
git checkout -b new-feature  # Create and switch to new branch
```

If you mess up:
```bash
git checkout main
git reset --hard backup      # Restore from backup
```

---

## Common Mistakes & Fixes

### Mistake: Committed wrong files
```bash
git reset --soft HEAD~1      # Undo commit
git reset HEAD filename      # Unstage wrong file
git add correct-file         # Stage correct file
git commit -m "Fixed commit"
```

### Mistake: Wrong commit message
```bash
git commit --amend -m "Correct message"
git push --force             # If already pushed
```

### Mistake: Pushed sensitive data (API keys, passwords)
```bash
# 1. Remove from files
git rm --cached .env
echo ".env" >> .gitignore

# 2. Commit removal
git commit -m "Remove sensitive data"
git push

# 3. Change the leaked credentials immediately!
```

### Mistake: Want to undo specific file from commit
```bash
git reset HEAD~1 filename    # Unstage from last commit
git checkout -- filename      # Restore original
git commit --amend           # Update commit
```

---

## Quick Reference

| What You Want | Command |
|---------------|---------|
| Undo local changes | `git reset --hard HEAD` |
| Undo last commit (keep changes) | `git reset --soft HEAD~1` |
| Undo last commit (delete changes) | `git reset --hard HEAD~1` |
| Undo pushed commit (safe) | `git revert HEAD && git push` |
| Delete last 3 commits | `git reset --hard HEAD~3` |
| View history | `git log --oneline` |
| Create backup | `git branch backup` |

---

## Emergency: Complete Project Reset

If everything is broken and you want to start fresh:

```bash
# 1. Save your work elsewhere (optional)
cp -r /Users/rushabhshah/Desktop/browser /Users/rushabhshah/Desktop/browser-backup

# 2. Delete local repo
cd /Users/rushabhshah/Desktop
rm -rf browser

# 3. Delete GitHub repo
gh repo delete evilcorp2019/custom-browser --yes

# 4. Start over
# Clone the backup or start from scratch
```

---

## Pro Tips

1. **Always create a backup branch before risky operations**
   ```bash
   git branch backup-before-experiment
   ```

2. **Use `git status` frequently**
   ```bash
   git status
   ```

3. **Preview what will be deleted**
   ```bash
   git reset --dry-run HEAD~1
   ```

4. **Stash changes temporarily**
   ```bash
   git stash              # Save changes
   git stash pop          # Restore changes
   ```

5. **Check what you're about to commit**
   ```bash
   git diff --cached
   ```

---

## Need Help?

- View current state: `git status`
- View commit history: `git log --oneline`
- View changes: `git diff`
- Get help: `git help <command>`
