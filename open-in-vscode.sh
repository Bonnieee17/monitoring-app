#!/bin/bash
# ============================================
#  DevOps Monitor - VS Code Launcher
#  Run this script to open the project in VS Code
#  Usage: bash open-in-vscode.sh
# ============================================

echo "🚀 Opening DevOps Monitor in VS Code..."

# Check if VS Code is installed
if ! command -v code &> /dev/null; then
  echo "❌ VS Code CLI not found. Please install VS Code and ensure 'code' is in your PATH."
  echo "   Download: https://code.visualstudio.com/"
  exit 1
fi

# Open the workspace file
code devops-monitor.code-workspace

echo "✅ VS Code launched with devops-monitor workspace!"
echo ""
echo "📦 To install dependencies, open the VS Code terminal and run:"
echo "   npm run install:all"
echo ""
echo "▶️  To start both frontend + server:"
echo "   npm run dev"
