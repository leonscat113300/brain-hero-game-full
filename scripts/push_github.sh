#!/bin/bash
# Push the Brain Hero project to GitHub (token read from /tmp/ghtoken, never stored in the repo).
set -e
cd /home/z/my-project
TOKEN=$(cat /tmp/ghtoken)
REMOTE="https://leonscat113300:${TOKEN}@github.com/leonscat113300/brain-hero-game-full.git"
git remote remove origin 2>/dev/null || true
git remote add origin "$REMOTE"
git fetch origin main --quiet
git branch -f backup-remote-main origin/main
git push --force origin HEAD:main
git remote remove origin
echo "PUSH OK"
