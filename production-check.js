const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

// Production readiness checker for San#Loc
class ProductionChecker {
  constructor() {
    this.errors = [];
    this.warnings = [];
    this.passed = [];
  }

  log(type, message) {
    const timestamp = new Date().toISOString();
    const icons = { error: '❌', warning: '⚠️', success: '✅' };
    console.log(`${icons[type]} [${timestamp}] ${message}`);
    
    switch(type) {
      case 'error': this.errors.push(message); break;
      case 'warning': this.warnings.push(message); break;
      case 'success': this.passed.push(message); break;
    }
  }

  checkEnvironmentVariables() {
    console.log('\n🔍 Checking Environment Variables...');
    
    const required = [
      'NODE_ENV',
      'MONGODB_URI', 
      'JWT_SECRET',
      'EMAIL_USER',
      'EMAIL_PASS',
      'EMAIL_FROM'
    ];

    const optional = [
      'PORT',
      'CORS_ORIGIN',
      'RATE_LIMIT_WINDOW_MS',
      'RATE_LIMIT_MAX_REQUESTS',
      'LOG_LEVEL'
    ];

    // Check required variables
    required.forEach(envVar => {
      if (process.env[envVar]) {
        this.log('success', `Required variable ${envVar} is set`);
        
        // Validate specific variables
        if (envVar === 'JWT_SECRET' && process.env[envVar].length < 32) {
          this.log('warning', `JWT_SECRET should be at least 32 characters long`);
        }
        
        if (envVar === 'MONGODB_URI' && !process.env[envVar].includes('mongodb')) {
          this.log('error', `MONGODB_URI doesn't appear to be a valid MongoDB connection string`);
        }
        
        if (envVar === 'EMAIL_PASS' && process.env[envVar].length !== 16) {
          this.log('warning', `EMAIL_PASS should be a 16-character Gmail app password`);
        }
      } else {
        this.log('error', `Required environment variable ${envVar} is missing`);
      }
    });

    // Check optional variables
    optional.forEach(envVar => {
      if (process.env[envVar]) {
        this.log('success', `Optional variable ${envVar} is set`);
      } else {
        this.log('warning', `Optional variable ${envVar} is not set (using defaults)`);
      }
    });
  }

  checkFiles() {
    console.log('\n📁 Checking Required Files...');
    
    const requiredFiles = [
      'package.json',
      'server/index.js',
      'server/routes/auth.js',
      'server/routes/profile.js',
      'server/models/User.js',
      'Dockerfile',
      'docker-compose.yml',
      '.gitignore'
    ];

    const optionalFiles = [
      '.github/workflows/deploy.yml',
      'healthcheck.js',
      'DEPLOYMENT-GUIDE.md',
      'README.md'
    ];

    requiredFiles.forEach(file => {
      if (fs.existsSync(path.join(__dirname, file))) {
        this.log('success', `Required file ${file} exists`);
      } else {
        this.log('error', `Required file ${file} is missing`);
      }
    });

    optionalFiles.forEach(file => {
      if (fs.existsSync(path.join(__dirname, file))) {
        this.log('success', `Optional file ${file} exists`);
      } else {
        this.log('warning', `Optional file ${file} is missing`);
      }
    });
  }

  checkPackageJson() {
    console.log('\n📦 Checking package.json...');
    
    try {
      const packageJson = require(path.join(__dirname, 'package.json'));
      
      // Check required scripts
      const requiredScripts = ['start', 'dev', 'test'];
      requiredScripts.forEach(script => {
        if (packageJson.scripts && packageJson.scripts[script]) {
          this.log('success', `Script "${script}" is defined`);
        } else {
          this.log('error', `Required script "${script}" is missing`);
        }
      });

      // Check Node.js version requirement
      if (packageJson.engines && packageJson.engines.node) {
        this.log('success', `Node.js version requirement specified: ${packageJson.engines.node}`);
      } else {
        this.log('warning', `No Node.js version requirement specified in engines field`);
      }

      // Check for security dependencies
      const securityDeps = ['helmet', 'express-rate-limit', 'express-mongo-sanitize', 'hpp'];
      securityDeps.forEach(dep => {
        if (packageJson.dependencies && packageJson.dependencies[dep]) {
          this.log('success', `Security dependency ${dep} is installed`);
        } else {
          this.log('warning', `Security dependency ${dep} is missing`);
        }
      });

    } catch (error) {
      this.log('error', `Could not read package.json: ${error.message}`);
    }
  }

  checkGitIgnore() {
    console.log('\n🙈 Checking .gitignore...');
    
    try {
      const gitignore = fs.readFileSync(path.join(__dirname, '.gitignore'), 'utf8');
      
      const criticalIgnores = ['.env', 'node_modules/', '*.log', '.DS_Store'];
      criticalIgnores.forEach(ignore => {
        if (gitignore.includes(ignore)) {
          this.log('success', `Critical ignore pattern "${ignore}" is present`);
        } else {
          this.log('error', `Critical ignore pattern "${ignore}" is missing`);
        }
      });

    } catch (error) {
      this.log('error', `Could not read .gitignore: ${error.message}`);
    }
  }

  checkSecurity() {
    console.log('\n🔒 Checking Security Configuration...');
    
    // Check if .env files are not committed
    if (fs.existsSync(path.join(__dirname, '.env'))) {
      // Check if .env is properly ignored
      try {
        const gitignore = fs.readFileSync(path.join(__dirname, '.gitignore'), 'utf8');
        if (gitignore.includes('.env')) {
          this.log('success', '.env file exists and is properly ignored in .gitignore');
        } else {
          this.log('warning', '.env file exists - ensure it\'s in .gitignore');
        }
      } catch (error) {
        this.log('warning', '.env file exists - ensure it\'s in .gitignore');
      }
    } else {
      this.log('success', 'No .env file in repository (good for security)');
    }

    // Check for hardcoded secrets (basic check)
    const sensitiveFiles = ['server/index.js', 'server/routes/auth.js'];
    const secretPatterns = [
      /password\s*=\s*["'][^"']+["']/i,
      /secret\s*=\s*["'][^"']+["']/i,
      /key\s*=\s*["'][^"']+["']/i
    ];

    sensitiveFiles.forEach(file => {
      if (fs.existsSync(path.join(__dirname, file))) {
        const content = fs.readFileSync(path.join(__dirname, file), 'utf8');
        
        let foundSecrets = false;
        secretPatterns.forEach(pattern => {
          if (pattern.test(content)) {
            foundSecrets = true;
          }
        });

        if (foundSecrets) {
          this.log('warning', `Potential hardcoded secrets found in ${file}`);
        } else {
          this.log('success', `No hardcoded secrets detected in ${file}`);
        }
      }
    });
  }

  async checkDependencyVulnerabilities() {
    console.log('\n🛡️ Checking Dependencies...');
    
    try {
      const { execSync } = require('child_process');
      
      // Run npm audit
      const auditResult = execSync('npm audit --audit-level moderate --json', { 
        encoding: 'utf8',
        timeout: 30000
      });
      
      const audit = JSON.parse(auditResult);
      
      if (audit.metadata.vulnerabilities.total === 0) {
        this.log('success', 'No known vulnerabilities found in dependencies');
      } else {
        const { high, critical } = audit.metadata.vulnerabilities;
        if (critical > 0) {
          this.log('error', `${critical} critical vulnerabilities found in dependencies`);
        }
        if (high > 0) {
          this.log('warning', `${high} high severity vulnerabilities found in dependencies`);
        }
      }
    } catch (error) {
      this.log('warning', `Could not run dependency audit: ${error.message}`);
    }
  }

  generateReport() {
    console.log('\n' + '='.repeat(60));
    console.log('📊 PRODUCTION READINESS REPORT');
    console.log('='.repeat(60));
    
    console.log(`\n✅ Passed Checks: ${this.passed.length}`);
    console.log(`⚠️  Warnings: ${this.warnings.length}`);
    console.log(`❌ Errors: ${this.errors.length}`);
    
    if (this.errors.length > 0) {
      console.log('\n❌ CRITICAL ISSUES TO FIX:');
      this.errors.forEach(error => console.log(`   • ${error}`));
    }
    
    if (this.warnings.length > 0) {
      console.log('\n⚠️  WARNINGS TO CONSIDER:');
      this.warnings.forEach(warning => console.log(`   • ${warning}`));
    }
    
    const score = Math.round((this.passed.length / (this.passed.length + this.warnings.length + this.errors.length)) * 100);
    
    console.log(`\n🎯 Production Readiness Score: ${score}%`);
    
    if (score >= 90) {
      console.log('🎉 Excellent! Your app is ready for production deployment.');
    } else if (score >= 75) {
      console.log('👍 Good! Address the warnings for optimal production deployment.');
    } else if (score >= 60) {
      console.log('⚠️  Fair. Please address the critical issues before deploying.');
    } else {
      console.log('❌ Not ready for production. Fix critical issues first.');
    }
    
    console.log('\n📚 Next Steps:');
    console.log('1. Fix all critical errors');
    console.log('2. Review and address warnings');
    console.log('3. Set up environment variables on your hosting platform');
    console.log('4. Run final tests before deployment');
    console.log('5. Deploy using GitHub Actions or manual deployment');
    
    return score >= 75; // Consider ready if 75% or higher
  }

  async runAllChecks() {
    console.log('🚀 Running Production Readiness Check for San#Loc...\n');
    
    this.checkFiles();
    this.checkPackageJson();
    this.checkEnvironmentVariables();
    this.checkGitIgnore();
    this.checkSecurity();
    await this.checkDependencyVulnerabilities();
    
    return this.generateReport();
  }
}

// Run the checker
const checker = new ProductionChecker();
checker.runAllChecks()
  .then(isReady => {
    process.exit(isReady ? 0 : 1);
  })
  .catch(error => {
    console.error('❌ Production check failed:', error);
    process.exit(1);
  });