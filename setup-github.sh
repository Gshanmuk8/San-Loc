#!/bin/bash

# GitHub Repository Setup Script for San#Loc
# This script helps you set up your repository for deployment

echo "🚀 Setting up San#Loc for GitHub deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if git is installed
if ! command -v git &> /dev/null; then
    print_error "Git is not installed. Please install Git first."
    exit 1
fi

print_status "Checking current directory..."
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please run this script from your project root."
    exit 1
fi

print_success "Found package.json - proceeding with setup"

# Initialize git repository if not already done
if [ ! -d ".git" ]; then
    print_status "Initializing Git repository..."
    git init
    print_success "Git repository initialized"
else
    print_status "Git repository already exists"
fi

# Create .gitignore if it doesn't exist
if [ ! -f ".gitignore" ]; then
    print_status "Creating .gitignore file..."
    cat > .gitignore << 'EOF'
# Dependencies
node_modules/
npm-debug.log*

# Environment variables
.env
.env.local
.env.*.local

# Logs
logs/
*.log

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Build outputs
dist/
build/
public/css/output.css
public/js/bundle.min.js

# OS generated files
.DS_Store
Thumbs.db

# IDE files
.vscode/
.idea/

# SSL certificates
ssl/

# Uploads
uploads/

# Coverage
coverage/
EOF
    print_success ".gitignore created"
fi

# Stage all files
print_status "Staging files for commit..."
git add .

# Check if there are any changes to commit
if git diff --staged --quiet; then
    print_warning "No changes to commit"
else
    # Commit the changes
    print_status "Committing initial setup..."
    git commit -m "Initial commit: San#Loc deployment setup

- Added GitHub Actions workflow for CI/CD
- Updated Dockerfile for production
- Enhanced docker-compose with Redis and Nginx
- Added environment configuration templates
- Set up deployment-ready project structure"
    print_success "Initial commit created"
fi

# Instructions for user
echo ""
echo "================================================================"
echo "🎉 GitHub Setup Complete!"
echo "================================================================"
echo ""
echo "Next steps to deploy to GitHub:"
echo ""
echo "1. Create a new repository on GitHub:"
echo "   https://github.com/new"
echo ""
echo "2. Add the remote repository:"
echo "   git remote add origin https://github.com/YOUR_USERNAME/sanloc-app.git"
echo ""
echo "3. Push to GitHub:"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "4. Set up GitHub Secrets (Settings → Secrets and variables → Actions):"
echo "   Required secrets:"
echo "   - HEROKU_API_KEY: Your Heroku API key"
echo "   - HEROKU_APP_NAME: Your Heroku app name"
echo "   - HEROKU_EMAIL: Your Heroku account email"
echo "   - VERCEL_TOKEN: Your Vercel deployment token"
echo "   - SNYK_TOKEN: Your Snyk security token (optional)"
echo ""
echo "5. For MongoDB Atlas (recommended for production):"
echo "   - Create cluster at https://cloud.mongodb.com"
echo "   - Get connection string"
echo "   - Add to your hosting platform's environment variables"
echo ""
echo "6. Environment Variables to set on your hosting platform:"
echo "   - NODE_ENV=production"
echo "   - MONGODB_URI=your_mongodb_connection_string"
echo "   - JWT_SECRET=your_secure_jwt_secret"
echo "   - EMAIL_USER=your_gmail@gmail.com"
echo "   - EMAIL_PASS=your_gmail_app_password"
echo "   - EMAIL_FROM=\"San#Loc <your_gmail@gmail.com>\""
echo ""
echo "================================================================"
echo "🔧 Available Deployment Options:"
echo "================================================================"
echo ""
echo "• Heroku: Automatic deployment via GitHub Actions"
echo "• Vercel: Automatic deployment via GitHub Actions"
echo "• Railway: Connect GitHub repo directly"
echo "• DigitalOcean: Use Docker deployment"
echo "• AWS/Azure: Use container services"
echo ""
echo "The GitHub Actions workflow will:"
echo "✅ Run tests on every push"
echo "✅ Check for security vulnerabilities"
echo "✅ Build and deploy automatically"
echo "✅ Run on Node.js 18.x with MongoDB"
echo ""
echo "Happy deploying! 🚀"