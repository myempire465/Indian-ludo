#!/usr/bin/env bash
# ============================================================
# setup.sh — One-time project setup
# Run this once after cloning. After that use pnpm dev:web.
# ============================================================
set -e

echo "🔧 Installing workspace dependencies..."
pnpm install

echo "✅ Setup complete."
echo ""
echo "Available commands:"
echo "  pnpm dev:web     — Start Vite dev server (http://localhost:5173)"
echo "  pnpm test        — Run game engine tests"
echo "  pnpm build       — Production build"
