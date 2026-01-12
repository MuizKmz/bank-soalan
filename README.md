# Bank Soalan & JSU Management System

A comprehensive, production-ready web-based platform for Malaysian TVET institutions to manage examination items, JSU standards, and exam generation with modern architecture designed for scalability and reliability.

## 🎯 Project Overview

**System Purpose:**
- Digitalize and streamline the full lifecycle of exam development for TVET institutions
- Standardize JSU (Jadual Spesifikasi Ujian) compliance
- Manage examination items with validation workflow
- Auto-generate balanced exam sets

**Key Features:**
- ✅ Module & Course Management
- ✅ JSU Standard & Individual creation
- ✅ Item Bank with categorization (Objective/Subjective/Essay)
- ✅ Multi-level validation workflow
- ✅ Auto-generation of exam sets
- ✅ Role-based access control (5 user types)
- ✅ JWT authentication
- ✅ Scalable architecture for big data operations
- ✅ Comprehensive error handling & logging

## 🏗️ System Architecture

### Backend Stack
- **Framework:** NestJS (Modular, production-grade)
- **Database:** MySQL with Prisma ORM
- **Authentication:** JWT + Role-Based Access Control (RBAC)
- **File Storage:** Local or S3-compatible
- **Validation:** Class-validator
- **Logging:** Winston

### Frontend Stack
- **Framework:** Vue.js 3 (SPA)
- **UI Library:** Element Plus
- **State Management:** Pinia
- **HTTP Client:** Axios
- **Styling:** SCSS/CSS

### Database Models
```
User (with roles: ADMIN, PEMBANGUN_JSU, PEMBANGUN_ITEM_SOALAN, PENGAJAR_VALIDATOR, PEMBANGUN_SET_SOALAN)
├── Modul
│   ├── Topik
│   ├── ItemBank
│   │   ├── ItemFile
│   │   └── ItemComment
│   ├── JsuSet (Standard/Individu)
│   └── ExamSet
│       ├── SetItem
│       └── ExamSetVersion
├── Kursus
│   └── Noss
├── Pensijilan
├── Kredit
└── AuditLog
```

## 📋 User Roles & Responsibilities

| Role | Module Access | Responsibilities |
|------|---------------|------------------|
| **ADMIN** | All | Master data management, user assignments, system oversight |
| **PEMBANGUN_JSU** | JSU Builder | Design JSU Standard & Individu, define topics & weightage |
| **PEMBANGUN_ITEM_SOALAN** | Item Bank | Create & upload exam items following JSU Individu |
| **PENGAJAR_VALIDATOR** | Validation | Review, comment, approve/reject items |
| **PEMBANGUN_SET_SOALAN** | Set Generator | Generate balanced exam sets, upload final versions |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- MySQL 8.0+
- Git

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local with your database credentials
# DATABASE_URL="mysql://root:password@localhost:3306/bank_soalan_db"

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run migrate:dev

# Start development server
npm run start:dev
```

**Backend runs on:** `http://localhost:3000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

**Frontend runs on:** `http://localhost:5173`

## 📊 API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login

### Modules (Admin)
- `GET /moduls` - List all modules (paginated)
- `POST /moduls` - Create module
- `GET /moduls/:id` - Get module details
- `PUT /moduls/:id` - Update module
- `DELETE /moduls/:id` - Delete module
- `POST /moduls/:modulId/assign-lecturer/:userId` - Assign lecturer
- `DELETE /moduls/:modulId/remove-lecturer/:userId` - Remove lecturer assignment

### JSU (JSU Developer)
- `GET /jsu-sets` - List JSU sets
- `POST /jsu-sets` - Create JSU set
- `GET /jsu-sets/:id` - Get JSU details
- `PUT /jsu-sets/:id` - Update JSU

### Item Bank (Item Developer)
- `GET /items` - List items (with filters)
- `POST /items` - Create item
- `PUT /items/:id` - Update item
- `DELETE /items/:id` - Delete item
- `POST /items/:id/submit-review` - Submit for validation

### Validation (Validator)
- `GET /items/pending-review` - Get items pending validation
- `POST /items/:id/approve` - Approve item
- `POST /items/:id/reject` - Reject item
- `POST /items/:id/comment` - Add comment

### Exam Sets (Set Generator)
- `GET /exam-sets` - List exam sets
- `POST /exam-sets/generate` - Auto-generate exam set
- `POST /exam-sets/:id/upload` - Upload final exam set
- `GET /exam-sets/:id/download` - Download exam set

## 🛡️ Security Features

- **JWT Authentication** with token expiration
- **Role-Based Access Control** (RBAC)
- **Password hashing** with bcryptjs
- **CORS configuration** for frontend
- **Request validation** with class-validator
- **SQL injection prevention** via Prisma ORM
- **Audit logging** for all operations
- **Encrypted connections** (HTTPS in production)

## 🔄 Data Flow Workflow

```
1. ADMIN sets up modules & assigns roles
   ↓
2. PEMBANGUN_JSU builds JSU Standard & Individual
   ↓
3. PEMBANGUN_ITEM_SOALAN creates exam items per JSU specs
   ↓
4. PENGAJAR_VALIDATOR reviews & approves items
   ↓
5. PEMBANGUN_SET_SOALAN generates balanced exam sets
   ↓
6. Final versions uploaded & archived for audit trail
```

## 📈 Scalability & Performance

### Design for Big Data:
- **Pagination** on all list endpoints
- **Database indexing** on frequently queried fields
- **Connection pooling** via Prisma
- **Lazy loading** of relationships
- **Async operations** for file uploads
- **In-memory caching** considerations for frequently accessed data
- **Background job queue** for heavy operations (future enhancement)

### Error Handling:
- **Global exception filter** for consistent error responses
- **Graceful error messages** for users
- **Comprehensive logging** with Winston
- **Request/Response logging** for debugging
- **Automatic retry logic** for database operations

## 🧪 Testing

```bash
# Backend
cd backend
npm run test              # Run unit tests
npm run test:cov          # Coverage report
npm run test:e2e          # E2E tests

# Frontend (future implementation)
cd frontend
npm run test              # Run tests
```

## 📦 Building for Production

### Backend
```bash
cd backend
npm run build
npm run start:prod
```

### Frontend
```bash
cd frontend
npm run build
# Output in dist/ ready for deployment
```

## 🔐 Environment Variables

### Backend (.env)
```
DATABASE_URL=mysql://user:password@host:3306/database
JWT_SECRET=your-secret-key-min-32-chars
JWT_EXPIRATION=24h
PORT=3000
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com
```

### Frontend (.env)
```
VITE_API_BASE_URL=https://api.yourdomain.com
VITE_APP_TITLE=Bank Soalan & JSU Management System
```

## 📚 Module Structure

### Backend
```
backend/
├── src/
│   ├── main.ts                 # Entry point
│   ├── app.module.ts           # Main module
│   ├── auth/                   # Authentication
│   ├── modules/
│   │   └── modul/              # Module management
│   ├── common/
│   │   ├── filters/            # Exception filters
│   │   ├── guards/             # JWT & RBAC guards
│   │   ├── decorators/         # Custom decorators
│   │   └── services/           # Shared services
│   └── prisma/                 # Database service
├── prisma/
│   └── schema.prisma           # Data models
└── package.json
```

### Frontend
```
frontend/
├── src/
│   ├── main.ts                 # Entry point
│   ├── App.vue                 # Root component
│   ├── router/                 # Route definitions
│   ├── stores/                 # Pinia stores
│   ├── api/                    # API client
│   ├── components/             # Reusable components
│   ├── views/
│   │   ├── auth/              # Login/Register
│   │   ├── dashboard/         # Dashboard
│   │   ├── modul/             # Module management
│   │   ├── jsu/               # JSU builder
│   │   ├── items/             # Item management
│   │   └── sets/              # Set generator
│   └── layouts/               # Layout components
├── index.html
└── package.json
```

## 🐛 Common Issues & Solutions

### Database Connection Failed
```bash
# Ensure MySQL is running
# Verify DATABASE_URL in .env
# Check MySQL credentials
mysql -u root -p -h localhost
```

### Port Already in Use
```bash
# Backend (change port in .env)
PORT=3001

# Frontend (Vite will auto-select if port busy)
npm run dev -- --port 5174
```

### CORS Errors
```bash
# Ensure CORS_ORIGIN in backend .env matches frontend URL
CORS_ORIGIN=http://localhost:5173
```

## 🚀 Deployment

### Using Docker (Recommended)
```bash
# Build Docker images
docker-compose up -d

# Run migrations
docker-compose exec api npm run migrate:deploy
```

### Using Azure App Service
```bash
# Deploy backend
az webapp deployment

# Deploy frontend as static site
az staticwebapp deployment
```

## 📖 API Documentation

Full API documentation available at:
- `GET /api` - View all available endpoints
- `GET /health` - Health check endpoint

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/feature-name`
2. Commit changes: `git commit -am 'Add feature'`
3. Push branch: `git push origin feature/feature-name`
4. Create Pull Request

## 📝 License

MIT License

## 👥 Support

For issues and questions:
- Create GitHub Issues
- Contact: your-email@domain.com

## 🎓 Learning Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [Vue.js 3 Guide](https://vuejs.org)
- [Prisma ORM](https://www.prisma.io)
- [Element Plus UI](https://element-plus.org)

---

**Last Updated:** November 2024
**Version:** 1.0.0
#   b a n k - s o a l a n  
 