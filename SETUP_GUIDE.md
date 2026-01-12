# Setup & Installation Guide

## 📋 Prerequisites

Before starting, ensure you have installed:

- **Node.js**: v18.x or higher (https://nodejs.org)
- **npm**: comes with Node.js
- **MySQL**: v8.0 or higher (https://www.mysql.com/downloads/)
- **Git**: for version control

### Verify Installations

```bash
node --version        # Should show v18+
npm --version        # Should show 8+
mysql --version      # Should show 8+
```

## 🔧 Backend Setup

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

This installs all required packages including NestJS, Prisma, JWT, and testing libraries.

### 3. Create Database

```bash
# Connect to MySQL
mysql -u root -p

# Create database
CREATE DATABASE bank_soalan_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'soalan_user'@'localhost' IDENTIFIED BY 'secure_password_123';
GRANT ALL PRIVILEGES ON bank_soalan_db.* TO 'soalan_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 4. Configure Environment Variables

```bash
# Copy example to local env file
cp .env.example .env.local

# Edit .env.local with your details
```

**Example .env.local:**
```
DATABASE_URL="mysql://soalan_user:secure_password_123@localhost:3306/bank_soalan_db"
JWT_SECRET="your-super-secret-jwt-key-min-32-characters"
JWT_EXPIRATION="24h"
PORT=3000
NODE_ENV="development"
CORS_ORIGIN="http://localhost:5173"
UPLOAD_FOLDER="./uploads"
MAX_FILE_SIZE=52428800
```

### 5. Generate Prisma Client & Run Migrations

```bash
# Generate Prisma client from schema
npm run prisma:generate

# Run database migrations (creates tables)
npm run migrate:dev
```

On first run, Prisma will ask if you want to create a new migration. Type `y` for yes.

### 6. (Optional) Seed Database

```bash
# Add seed data (for testing)
npm run prisma:seed
```

### 7. Start Backend Development Server

```bash
npm run start:dev
```

Expected output:
```
[Nest] 12345 - 11/30/2024, 10:30:00 AM LOG [NestFactory] Starting Nest application...
[Nest] 12345 - 11/30/2024, 10:30:00 AM LOG [InstanceLoader] AuthModule dependencies initialized
...
✅ Application running on http://localhost:3000
📚 API Documentation: http://localhost:3000/api
```

### 8. Test Backend API

```bash
# Check health endpoint
curl http://localhost:3000/health

# Get API info
curl http://localhost:3000/api

# Expected response:
# {
#   "status": "UP",
#   "timestamp": "2024-11-30T10:30:00.000Z",
#   "environment": "development"
# }
```

## 🎨 Frontend Setup

### 1. Navigate to Frontend Directory

```bash
cd frontend
```

### 2. Install Dependencies

```bash
npm install
```

This installs Vue.js, Vite, Element Plus, Pinia, and other frontend libraries.

### 3. Configure Environment Variables

```bash
# Copy example to local env file
cp .env.example .env.local

# Edit .env.local (usually no changes needed for development)
```

**Example .env.local:**
```
VITE_API_BASE_URL=http://localhost:3000
VITE_APP_TITLE=Bank Soalan & JSU Management System
```

### 4. Start Frontend Development Server

```bash
npm run dev
```

Expected output:
```
VITE v5.0.8  ready in 456 ms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

### 5. Open in Browser

Navigate to: **http://localhost:5173**

## 🧪 Quick Test Workflow

### 1. Test Registration

```bash
# Open http://localhost:5173 in browser
# Click "Register here" link
# Fill in form:
#   Full Name: Admin User
#   Email: admin@example.com
#   Password: password123
#   Role: JSU Developer
# Click Register
```

### 2. Test Login

```bash
# After registration, you should be redirected to dashboard
# Or go to http://localhost:5173/login and login with credentials above
```

### 3. Test API Directly with cURL

```bash
# Register user via API
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "nama": "Test User",
    "role": "ADMIN"
  }'

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# Copy the access_token from response

# Get modules (requires authentication)
curl -X GET http://localhost:3000/moduls \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 🐛 Troubleshooting

### Issue: "MySQL Connection Refused"

```bash
# Check if MySQL is running
# On Windows:
net start MySQL80

# On Mac:
brew services start mysql

# On Linux:
sudo systemctl start mysql

# Verify connection
mysql -u soalan_user -p -h localhost
# Enter password: secure_password_123
```

### Issue: "Port 3000 Already in Use"

```bash
# Find process using port 3000
# Windows:
netstat -ano | findstr :3000

# Kill process (Windows):
taskkill /PID 12345 /F

# Mac/Linux:
lsof -i :3000
kill -9 12345
```

### Issue: "Port 5173 Already in Use"

```bash
# Vite will automatically try port 5174, 5175, etc.
# Or change in vite.config.ts:
# server: { port: 3001 }
```

### Issue: "Prisma Migrate Error"

```bash
# Reset database and migrations (WARNING: Deletes all data!)
npm run migrate:reset

# Or manually reset
npm run prisma:studio  # Open UI to view/delete data
```

### Issue: "npm install Fails"

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

## 📊 Database Management

### View Database

```bash
# Open Prisma Studio
cd backend
npm run prisma:studio
```

Opens interactive database UI at `http://localhost:5555`

### Export Database

```bash
# Backup database
mysqldump -u soalan_user -p bank_soalan_db > backup.sql

# Restore database
mysql -u soalan_user -p bank_soalan_db < backup.sql
```

## 🚀 Production Build

### Backend Production Build

```bash
cd backend

# Build
npm run build

# Start production
npm run start:prod
```

### Frontend Production Build

```bash
cd frontend

# Build (creates dist/ folder)
npm run build

# Serve production build (for testing)
npm install -g serve
serve -s dist -l 3000
```

## 📦 Production Deployment

### Using PM2 (Node.js Process Manager)

```bash
# Install PM2 globally
npm install -g pm2

# Start backend with PM2
cd backend
npm run build
pm2 start dist/main.js --name "soalan-api"

# Start frontend (or use nginx)
cd frontend
npm run build
pm2 serve dist 5000 --name "soalan-web" --spa

# View logs
pm2 logs

# Restart on reboot
pm2 startup
pm2 save
```

### Using Docker (Recommended)

See `docker-compose.yml` and `Dockerfile` files in project root.

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

## ✅ Verification Checklist

- [ ] Node.js and npm installed
- [ ] MySQL database created and running
- [ ] Backend dependencies installed
- [ ] Frontend dependencies installed
- [ ] `.env.local` files created in both backend and frontend
- [ ] Database migrations run successfully
- [ ] Backend server running on http://localhost:3000
- [ ] Frontend server running on http://localhost:5173
- [ ] Can register and login from frontend
- [ ] API endpoints responding (test with cURL)
- [ ] Prisma Studio accessible

## 📞 Support

If you encounter issues:

1. Check error messages carefully
2. Review logs: Backend logs in terminal, Frontend in browser console (F12)
3. Verify all environment variables are set correctly
4. Ensure database is running and accessible
5. Clear cache and reinstall if needed
6. Check GitHub issues or contact support

---

**Next Steps:** Read `API_DOCUMENTATION.md` for endpoint details
