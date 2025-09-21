# Production-ready Dockerfile for San#Loc
FROM node:18-alpine AS base

# Install security updates and required packages
RUN apk add --no-cache \
    dumb-init \
    curl \
    && addgroup -g 1001 -S nodejs \
    && adduser -S sanloc -u 1001

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies with clean cache
RUN npm ci --only=production && npm cache clean --force

# Copy application code
COPY --chown=sanloc:nodejs . .

# Create necessary directories
RUN mkdir -p logs uploads public/css public/js \
    && chown -R sanloc:nodejs logs uploads public

# Build application (if build script exists)
RUN npm run build 2>/dev/null || echo "Build step skipped"

# Remove development files for security
RUN rm -rf .git .github .env* *.md docker-compose.yml .eslintrc* jest.config*

# Switch to non-root user for security
USER sanloc

# Expose port
EXPOSE 5000

# Enhanced health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:5000/health || exit 1

# Start application with proper signal handling
ENTRYPOINT ["dumb-init", "--"]
CMD ["npm", "start"]