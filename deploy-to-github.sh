#!/bin/bash

# San#Loc Deployment Script
# This script helps you deploy your San#Loc application to GitHub

echo "🚀 San#Loc GitHub Deployment Script"
echo "==================================="

echo ""
echo "Before running this script, please make sure you have:"
echo "1. Created a GitHub account (if you don't have one)"
echo "2. Created a new repository on GitHub for your San#Loc app"
echo ""

read -p "Enter your GitHub username: " github_username
read -p "Enter your repository name: " repo_name

echo ""
echo "Setting up Git remote..."
git remote add origin https://github.com/$github_username/$repo_name.git

echo "Pushing code to GitHub..."
git push -u origin main

echo ""
echo "✅ Deployment complete!"
echo "Your San#Loc application has been deployed to:"
echo "https://github.com/$github_username/$repo_name"
echo ""
echo "To update your application in the future, use these commands:"
echo "git add ."
echo "git commit -m \"Your commit message\""
echo "git push"