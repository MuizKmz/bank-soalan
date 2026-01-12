# Environment Configuration Guide

## Backend Environment Variables (.env.local)

### Database Configuration
```
# MySQL Database Connection
DATABASE_URL="mysql://username:password@localhost:3306/bank_soalan_db"

# Alternative format:
# DATABASE_URL="mysql://soalan_user:secure_password_123@127.0.0.1:3306/bank_soalan_db"
```

**Setting up the connection string:**
1. `username` - MySQL username (default: root)
2. `password` - MySQL user password
3. `localhost` - Database host (127.0.0.1 for local)
4. `3306` - MySQL port (default)
5. `bank_soalan_db` - Database name

### Authentication Configuration
```
# JWT Secret Key (minimum 32 characters, use strong random string)
JWT_SECRET="your-super-secret-jwt-key-min-32-characters-use-strong-random-string"

# JWT Token Expiration
JWT_EXPIRATION="24h"

# Options: 24h, 7d, 30d, etc.
```

**Generating a strong JWT secret:**
```bash
# On Linux/Mac:
openssl rand -base64 32

# On Windows PowerShell:
[Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((1..32 | ForEach-Object {[char](Get-Random -Minimum 33 -Maximum 127)}) -join ''))
```

### Server Configuration
```
# Server Port
PORT=3000

# Node Environment
NODE_ENV="development"

# Options: development, production, staging, test
```

### CORS Configuration
```
# Allowed Frontend Origin
CORS_ORIGIN="http://localhost:5173"

# For production:
# CORS_ORIGIN="https://yourdomain.com"
```

### File Upload Configuration
```
# Upload Directory
UPLOAD_FOLDER="./uploads"

# Maximum File Size (in bytes)
# 52428800 = 50MB
MAX_FILE_SIZE=52428800
```

### Complete Backend .env.local Example
```
# ============================================================
# DATABASE CONFIGURATION
# ============================================================
DATABASE_URL="mysql://soalan_user:secure_password_123@localhost:3306/bank_soalan_db"

# ============================================================
# AUTHENTICATION
# ============================================================
JWT_SECRET="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9eyJzdWIiOiIxMjM0NTY3ODkwIn0"
JWT_EXPIRATION="24h"

# ============================================================
# SERVER
# ============================================================
PORT=3000
NODE_ENV="development"

# ============================================================
# CORS
# ============================================================
CORS_ORIGIN="http://localhost:5173"

# ============================================================
# FILE UPLOAD
# ============================================================
UPLOAD_FOLDER="./uploads"
MAX_FILE_SIZE=52428800

# ============================================================
# OPTIONAL: ADVANCED CONFIGURATION
# ============================================================
# LOG_LEVEL="debug"
# DATABASE_LOG="query"
# ENABLE_SWAGGER="true"
```

---

## Frontend Environment Variables (.env.local)

### API Configuration
```
# Backend API Base URL
VITE_API_BASE_URL="http://localhost:3000"

# For production:
# VITE_API_BASE_URL="https://api.yourdomain.com"
```

### Application Configuration
```
# Application Title
VITE_APP_TITLE="Bank Soalan & JSU Management System"

# Application Version
VITE_APP_VERSION="1.0.0"
```

### Optional Features
```
# Enable Debug Mode
VITE_DEBUG="false"

# Enable Analytics
VITE_ENABLE_ANALYTICS="true"

# API Timeout (in milliseconds)
VITE_API_TIMEOUT="30000"
```

### Complete Frontend .env.local Example
```
# ============================================================
# API CONFIGURATION
# ============================================================
VITE_API_BASE_URL="http://localhost:3000"

# ============================================================
# APPLICATION CONFIGURATION
# ============================================================
VITE_APP_TITLE="Bank Soalan & JSU Management System"
VITE_APP_VERSION="1.0.0"

# ============================================================
# FEATURES
# ============================================================
VITE_DEBUG="false"
VITE_ENABLE_ANALYTICS="false"
VITE_API_TIMEOUT="30000"
```

---

## Database Setup

### Create MySQL Database & User

```sql
-- Connect as root
mysql -u root -p

-- Create database
CREATE DATABASE bank_soalan_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Create dedicated user
CREATE USER 'soalan_user'@'localhost' 
IDENTIFIED BY 'secure_password_123';

-- Grant privileges
GRANT ALL PRIVILEGES ON bank_soalan_db.* 
TO 'soalan_user'@'localhost';

-- Apply changes
FLUSH PRIVILEGES;

-- Verify
SHOW GRANTS FOR 'soalan_user'@'localhost';

-- Exit
EXIT;
```

### Connection Test

```bash
# Test connection
mysql -u soalan_user -p -h localhost bank_soalan_db

# Show tables (after migrations run)
SHOW TABLES;

# Exit
EXIT;
```

---

## Environment Variables by Environment

### Development (.env.local)
```
DATABASE_URL="mysql://soalan_user:dev_password@localhost:3306/bank_soalan_db"
NODE_ENV="development"
JWT_SECRET="dev-secret-key-for-testing-purposes"
CORS_ORIGIN="http://localhost:5173"
```

### Staging (.env.staging)
```
DATABASE_URL="mysql://soalan_user:staging_password@staging-db.example.com:3306/bank_soalan_staging"
NODE_ENV="staging"
JWT_SECRET="staging-secret-key-change-before-production"
CORS_ORIGIN="https://staging.yourdomain.com"
```

### Production (.env.production)
```
DATABASE_URL="mysql://soalan_prod:very_secure_password_here@prod-db.example.com:3306/bank_soalan_production"
NODE_ENV="production"
JWT_SECRET="use-long-random-secure-key-change-regularly"
CORS_ORIGIN="https://yourdomain.com"
```

---

## Security Best Practices

### 1. JWT Secret
- ✅ Minimum 32 characters
- ✅ Use random alphanumeric + special characters
- ✅ Change regularly in production
- ✅ Never commit to version control
- ✅ Use different secrets per environment

### 2. Database Password
- ✅ Minimum 12 characters
- ✅ Mix uppercase, lowercase, numbers, symbols
- ✅ Store securely in password manager
- ✅ Never hardcode in source code
- ✅ Rotate quarterly

### 3. CORS Origin
- ✅ Specify exact domain (no wildcards in production)
- ✅ Update for each environment
- ✅ Remove dev domains from production

### 4. File Permissions
- ✅ Keep .env files private (not in git)
- ✅ Set .env.local to 600 permissions
- ✅ Use .env.example for templates only

---

## Troubleshooting Environment Issues

### Issue: "Cannot find module 'dotenv'"
**Solution:** 
```bash
npm install dotenv
```

### Issue: "Database connection refused"
**Check:**
1. MySQL is running
2. Credentials are correct
3. Database exists
4. User has permissions

```bash
# Test connection
mysql -u soalan_user -p -h localhost
# Enter password when prompted
```

### Issue: "CORS error accessing backend"
**Check:**
1. Frontend VITE_API_BASE_URL matches backend URL
2. Backend CORS_ORIGIN matches frontend URL
3. Backend is running
4. Token is valid

### Issue: "JWT token invalid"
**Cause:** JWT_SECRET different between services
**Solution:** Ensure JWT_SECRET is identical in all instances

### Issue: "Port already in use"
**Solution:**
```bash
# Change PORT in .env to different number
PORT=3001  # instead of 3000
```

---

## Using Environment Variables in Code

### Backend (NestJS)
```typescript
// .env configuration
import { ConfigService } from '@nestjs/config';

constructor(private config: ConfigService) {}

// Access variables
const dbUrl = this.config.get<string>('DATABASE_URL');
const jwtSecret = this.config.get<string>('JWT_SECRET');
const port = this.config.get<number>('PORT');
```

### Frontend (Vue)
```typescript
// .env variables
const apiUrl = import.meta.env.VITE_API_BASE_URL;
const appTitle = import.meta.env.VITE_APP_TITLE;

// In components
import.meta.env.MODE  // 'development' or 'production'
import.meta.env.DEV   // true in dev mode
import.meta.env.PROD  // true in prod mode
```

---

## Production Deployment Checklist

- [ ] Change JWT_SECRET to strong random value
- [ ] Change all database passwords
- [ ] Update CORS_ORIGIN to production domain
- [ ] Set NODE_ENV to "production"
- [ ] Use HTTPS for API_BASE_URL
- [ ] Enable security headers
- [ ] Set up SSL certificates
- [ ] Configure firewall rules
- [ ] Enable database backups
- [ ] Set up monitoring & logging
- [ ] Review security settings
- [ ] Test all endpoints

---

## Environment Variables Reference Table

| Variable | Backend | Frontend | Default | Required | Example |
|----------|---------|----------|---------|----------|---------|
| DATABASE_URL | ✅ | ❌ | None | Yes | mysql://user:pass@host:3306/db |
| JWT_SECRET | ✅ | ❌ | None | Yes | long-random-string-32-chars |
| JWT_EXPIRATION | ✅ | ❌ | 24h | No | 24h, 7d, 30d |
| PORT | ✅ | ❌ | 3000 | No | 3000, 3001, 8080 |
| NODE_ENV | ✅ | ❌ | development | No | development, production |
| CORS_ORIGIN | ✅ | ❌ | http://localhost:5173 | No | https://domain.com |
| UPLOAD_FOLDER | ✅ | ❌ | ./uploads | No | ./uploads, /var/uploads |
| MAX_FILE_SIZE | ✅ | ❌ | 52428800 | No | 52428800 (50MB in bytes) |
| VITE_API_BASE_URL | ❌ | ✅ | http://localhost:3000 | No | https://api.domain.com |
| VITE_APP_TITLE | ❌ | ✅ | Bank Soalan | No | Your App Name |
| VITE_APP_VERSION | ❌ | ✅ | 1.0.0 | No | 1.0.0, 2.1.0 |

---

**Last Updated:** November 2024
**Note:** Always keep .env.local files out of version control. Use .env.example for templates.
