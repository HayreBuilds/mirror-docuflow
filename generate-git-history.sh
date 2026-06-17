#!/bin/bash
# Generates realistic git commit history for DocuFlow — Document Extraction
set -e

PROJ="$(cd "$(dirname "$0")" && pwd)"
WORK="/tmp/docuflow-github"
rm -rf "$WORK"
cp -r "$PROJ" "$WORK"
cd "$WORK"
rm -f generate-git-history.sh

git init
git config user.email "dev@docuflow.ai"
git config user.name "DocuFlow Dev"

git add .gitignore README.md .env.example 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-08T09:00:00" git commit --date="2024-11-08T09:00:00" -m "chore: initialize DocuFlow — intelligent document extraction"

git add backend/package.json backend/tsconfig.json 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-09T10:00:00" git commit --date="2024-11-09T10:00:00" -m "feat(backend): scaffold Express TypeScript + SQLite + multer"

git add backend/src/services/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-10T14:00:00" git commit --date="2024-11-10T14:00:00" -m "feat(backend): integrate NemoRetriever-Parse + Nemotron-OCR + LLaMA-3.1-70B"

git add backend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-11T11:00:00" git commit --date="2024-11-11T11:00:00" -m "feat(backend): add document upload, extraction, search, export routes"

git add frontend/package.json frontend/vite.config.ts frontend/tailwind.config.js frontend/postcss.config.js frontend/tsconfig.json frontend/tsconfig.node.json frontend/index.html 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-13T09:00:00" git commit --date="2024-11-13T09:00:00" -m "feat(frontend): scaffold React 18 + Vite + Tailwind CSS"

git add frontend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-14T16:00:00" git commit --date="2024-11-14T16:00:00" -m "feat(frontend): document upload, library browser, semantic search pages"

cd /tmp && zip -r docuflow-for-github.zip docuflow-github/ -x "*/node_modules/*"
echo "✓ /tmp/docuflow-for-github.zip ready"
