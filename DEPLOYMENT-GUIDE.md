# 🚀 San#Loc Deployment Guide

Complete guide for deploying San#Loc to various platforms via GitHub.

## 📋 Pre-Deployment Checklist

### ✅ **Code Preparation**
- [ ] All sensitive data moved to environment variables
- [ ] `.env` files added to `.gitignore`
- [ ] Production build scripts working
- [ ] Tests passing locally
- [ ] Security audit clean (`npm audit`)

### ✅ **Database Setup**
- [ ] MongoDB Atlas cluster created (recommended)
- [ ] Database user created with appropriate permissions
- [ ] IP whitelist configured (0.0.0.0/0 for production)
- [ ] Connection string obtained

### ✅ **Email Configuration**
- [ ] Gmail account with 2FA enabled
- [ ] App Password generated for Gmail
- [ ] Test email sending locally

## 🎯 Deployment Platforms

### 1. **Heroku Deployment** (Recommended for beginners)

#### Setup:
1. **Create Heroku account**: https://heroku.com
2. **Install Heroku CLI**: https://devcenter.heroku.com/articles/heroku-cli
3. **Create new app**: `heroku create your-app-name`

#### GitHub Secrets:
```
HEROKU_API_KEY=your_heroku_api_key
HEROKU_APP_NAME=your_heroku_app_name
HEROKU_EMAIL=your_heroku_email
```

#### Environment Variables on Heroku:
```bash
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/sanloc"
heroku config:set JWT_SECRET="your-super-secure-32-char-secret"
heroku config:set EMAIL_USER="your-gmail@gmail.com"
heroku config:set EMAIL_PASS="your-16-char-app-password"
heroku config:set EMAIL_FROM="San#Loc <your-gmail@gmail.com>"
```

#### Deploy:
- Push to `main` branch triggers automatic deployment via GitHub Actions
- Or manual: `git push heroku main`

---

### 2. **Vercel Deployment** (Great for Node.js apps)

#### Setup:
1. **Create Vercel account**: https://vercel.com
2. **Install Vercel CLI**: `npm i -g vercel`
3. **Login**: `vercel login`
4. **Get deployment token**: `vercel tokens create`

#### GitHub Secrets:
```
VERCEL_TOKEN=your_vercel_deployment_token
```

#### Environment Variables on Vercel:
- Set via Vercel dashboard → Project Settings → Environment Variables
- Or via `vercel env add`

---

### 3. **Railway Deployment** (Modern alternative)

#### Setup:
1. **Create Railway account**: https://railway.app
2. **Connect GitHub repo** directly in Railway dashboard
3. **Set environment variables** in Railway dashboard

#### Auto-deploys:
- Automatic deployment on every push to main branch
- Built-in database options available

---

### 4. **DigitalOcean App Platform**

#### Setup:
1. **Create DigitalOcean account**: https://digitalocean.com
2. **Create new app** from GitHub repository
3. **Configure build settings**:
   - Build Command: `npm run build`
   - Run Command: `npm start`
   - Node.js version: 18.x

---

### 5. **Docker Deployment** (Any platform)

#### Build and run:
```bash
# Build image
docker build -t sanloc-app .

# Run with environment variables
docker run -d \
  -p 5000:5000 \
  -e NODE_ENV=production \
  -e MONGODB_URI="your_mongodb_uri" \
  -e JWT_SECRET="your_jwt_secret" \
  -e EMAIL_USER="your_email" \
  -e EMAIL_PASS="your_password" \
  -e EMAIL_FROM="San#Loc <your_email>" \
  --name sanloc \
  sanloc-app
```

#### Docker Compose:
```bash
# Update docker-compose.yml with your environment variables
docker-compose up -d
```

## 🔐 Security Configuration

### **Environment Variables Required:**

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | Database connection | `mongodb+srv://...` |
| `JWT_SECRET` | JWT signing secret | 32+ character string |
| `EMAIL_USER` | Gmail address | `your@gmail.com` |
| `EMAIL_PASS` | Gmail app password | 16-character code |
| `EMAIL_FROM` | Email sender format | `"App <email>"` |
| `CORS_ORIGIN` | Allowed origins | `https://yourdomain.com` |

### **Database Security:**
- Use MongoDB Atlas with authentication
- Enable IP whitelisting
- Use strong passwords
- Regular backups enabled

### **SSL/HTTPS:**
- Most platforms provide free SSL
- For custom domains, use Let's Encrypt
- Redirect HTTP to HTTPS

## 📊 Monitoring & Maintenance

### **Health Checks:**
- `/health` endpoint for service monitoring
- Uptime monitoring (UptimeRobot, Pingdom)
- Error tracking (Sentry, LogRocket)

### **Logs:**
```bash
# Heroku
heroku logs --tail

# Vercel
vercel logs

# Docker
docker logs sanloc
```

### **Performance:**
- Enable compression (already configured)
- Use CDN for static assets
- Monitor response times
- Database indexing for queries

## 🔄 CI/CD Pipeline

The GitHub Actions workflow automatically:

1. **Tests** - Runs on every push/PR
2. **Security Audit** - Checks for vulnerabilities
3. **Build** - Creates production assets
4. **Deploy** - Deploys to configured platforms
5. **Notify** - Reports deployment status

### **Workflow Triggers:**
- Push to `main` branch → Deploy to production
- Pull Request → Run tests only
- Manual trigger → Deploy specific environment

## 🐛 Troubleshooting

### **Common Issues:**

#### 1. **Build Failures:**
```bash
# Check Node.js version
node --version  # Should be 16+ 

# Clear npm cache
npm cache clean --force
npm install
```

#### 2. **Database Connection:**
```bash
# Test MongoDB connection
node -e "require('mongoose').connect('YOUR_URI').then(() => console.log('Connected')).catch(console.error)"
```

#### 3. **Email Issues:**
- Verify 2FA enabled on Gmail
- Check app password (16 characters, no spaces)
- Test with nodemailer directly

#### 4. **Environment Variables:**
```bash
# Check if variables are set
echo $NODE_ENV
echo $MONGODB_URI
```

### **Debug Mode:**
```bash
# Enable debug logging
NODE_ENV=development DEBUG=* npm start
```

## 📈 Performance Optimization

### **Production Settings:**
- Enable compression
- Use rate limiting
- Implement caching headers
- Minify static assets
- Use CDN for images/assets

### **Database Optimization:**
- Add indexes for frequent queries
- Use connection pooling
- Monitor query performance
- Regular backups

### **Security Headers:**
- Helmet.js (already configured)
- CORS properly configured
- Input validation
- Rate limiting on auth routes

## 🔧 Maintenance Tasks

### **Regular Updates:**
```bash
# Update dependencies
npm update
npm audit fix

# Security patches
npm audit --audit-level moderate
```

### **Monitoring:**
- Set up alerts for downtime
- Monitor error rates
- Track performance metrics
- Database health checks

### **Backups:**
- Automated database backups
- Environment configuration backups
- Code repository backups

---

## 🆘 Support

If you encounter issues:

1. Check the **troubleshooting section** above
2. Review **GitHub Actions logs** for build failures
3. Check **platform-specific logs** for runtime issues
4. Verify **environment variables** are set correctly
5. Test **database connectivity** separately

## 🎉 Success!

Once deployed, your San#Loc application will be:
- ✅ Automatically deployed on code changes
- ✅ Secured with proper headers and rate limiting
- ✅ Monitored with health checks
- ✅ Optimized for production performance
- ✅ Ready to scale with demand

Your app will be available at your chosen platform's URL. Update your DNS records to point your custom domain to the deployment platform if needed.