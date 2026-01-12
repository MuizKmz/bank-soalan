# API Documentation

## Base URL
```
Development: http://localhost:3000
Production: https://api.yourdomain.com
```

## Authentication

All endpoints (except `/auth/register` and `/auth/login`) require JWT token in header:

```bash
Authorization: Bearer YOUR_ACCESS_TOKEN
```

---

## 🔐 Authentication Endpoints

### Register User
```
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "nama": "User Name",
  "role": "PEMBANGUN_JSU"  // ADMIN, PEMBANGUN_JSU, PEMBANGUN_ITEM_SOALAN, PENGAJAR_VALIDATOR, PEMBANGUN_SET_SOALAN
}

Response (201):
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "nama": "User Name",
    "role": "PEMBANGUN_JSU"
  }
}
```

### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response (200):
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "nama": "User Name",
    "role": "PEMBANGUN_JSU"
  }
}

Errors:
- 401: Invalid credentials
- 401: User account is inactive
```

---

## 📚 Module Management (Admin Only)

### List All Modules
```
GET /moduls?skip=0&take=10&kursusId=optional-uuid
Authorization: Bearer TOKEN

Query Parameters:
- skip: number (default: 0) - pagination offset
- take: number (default: 10) - items per page
- kursusId: uuid (optional) - filter by course

Response (200):
{
  "data": [
    {
      "id": "uuid",
      "kod": "MOD001",
      "nama": "Module Name",
      "learningOutcome": "Students will...",
      "kursusId": "uuid",
      "pensijilianId": "uuid",
      "kreditId": "uuid",
      "createdAt": "2024-11-30T10:00:00Z",
      "updatedAt": "2024-11-30T10:00:00Z",
      "kursus": { ... },
      "pensijilan": { ... },
      "kredit": { ... }
    }
  ],
  "total": 50,
  "skip": 0,
  "take": 10
}
```

### Create Module
```
POST /moduls
Authorization: Bearer TOKEN (ADMIN only)
Content-Type: application/json

{
  "kod": "MOD001",
  "nama": "Module Name",
  "learningOutcome": "Detailed learning outcomes",
  "kursusId": "uuid",
  "pensijilianId": "uuid",
  "kreditId": "uuid"
}

Response (201):
{
  "id": "uuid",
  "kod": "MOD001",
  "nama": "Module Name",
  ...
}

Errors:
- 400: Modul kod already exists
- 404: Kursus/Pensijilan/Kredit not found
```

### Get Module Details
```
GET /moduls/:id
Authorization: Bearer TOKEN

Response (200):
{
  "id": "uuid",
  "kod": "MOD001",
  "nama": "Module Name",
  "learningOutcome": "...",
  "assignments": [
    {
      "id": "uuid",
      "user": {
        "id": "uuid",
        "email": "lecturer@example.com",
        "nama": "Lecturer Name",
        "role": "PENGAJAR_VALIDATOR"
      }
    }
  ],
  "topics": [
    {
      "id": "uuid",
      "nama": "Topic 1",
      "pemberat": 25
    }
  ]
}
```

### Update Module
```
PUT /moduls/:id
Authorization: Bearer TOKEN (ADMIN only)
Content-Type: application/json

{
  "nama": "Updated Name",
  "learningOutcome": "Updated outcomes"
}

Response (200): Updated module object
```

### Delete Module
```
DELETE /moduls/:id
Authorization: Bearer TOKEN (ADMIN only)

Response (200): { id: "uuid" }
```

### Assign Lecturer to Module
```
POST /moduls/:modulId/assign-lecturer/:userId
Authorization: Bearer TOKEN (ADMIN only)

Response (200):
{
  "id": "uuid",
  "modulId": "uuid",
  "userId": "uuid",
  "assignedAt": "2024-11-30T10:00:00Z"
}
```

### Remove Lecturer Assignment
```
DELETE /moduls/:modulId/remove-lecturer/:userId
Authorization: Bearer TOKEN (ADMIN only)

Response (200): { success: true }
```

---

## 📋 JSU Sets (JSU Developer)

### Create JSU Set
```
POST /jsu-sets
Authorization: Bearer TOKEN (PEMBANGUN_JSU only)
Content-Type: application/json

{
  "nama": "JSU Standard - Module 1",
  "modulId": "uuid",
  "tipe": "STANDARD",  // or "INDIVIDU"
  "metadata": {
    "topics": [
      {
        "nama": "Topic 1",
        "pemberat": 25,
        "items": {
          "OBJEKTIF": 5,
          "SUBJEKTIF": 0,
          "ESEI": 0
        }
      }
    ],
    "totalSoalan": 20,
    "waktuUjian": 30
  }
}

Response (201): JSU set object
```

### List JSU Sets by Module
```
GET /jsu-sets?modulId=uuid
Authorization: Bearer TOKEN

Response (200):
{
  "data": [ ... ],
  "total": 10
}
```

### Get JSU Set Details
```
GET /jsu-sets/:id
Authorization: Bearer TOKEN

Response (200): JSU set object
```

### Update JSU Set
```
PUT /jsu-sets/:id
Authorization: Bearer TOKEN (PEMBANGUN_JSU only)
Content-Type: application/json

{
  "nama": "Updated name",
  "metadata": { ... }
}

Response (200): Updated JSU set
```

### Approve JSU Set
```
POST /jsu-sets/:id/approve
Authorization: Bearer TOKEN (ADMIN only)

Response (200): { status: "APPROVED" }
```

---

## 📝 Item Bank (Item Developer)

### Create Item
```
POST /items
Authorization: Bearer TOKEN (PEMBANGUN_ITEM_SOALAN only)
Content-Type: application/json

{
  "modulId": "uuid",
  "topikId": "uuid",
  "pertanyaan": "Question text",
  "jenis": "OBJEKTIF",  // or "SUBJEKTIF", "ESEI"
  "tingkatKesulitan": "SEDERHANA",  // or "RENDAH", "TINGGI"
  "skillCategory": "FAKTA_TEORI",  // or "PROSEDUR", "SIKAP_KESELAMATAN"
  "jawaban": "Correct answer",
  "pilihanJawaban": "[\"A. Option 1\", \"B. Option 2\", \"C. Option 3\", \"D. Option 4\"]"
}

Response (201): Item object
```

### List Items
```
GET /items?skip=0&take=10&modulId=uuid&status=DRAFT
Authorization: Bearer TOKEN

Query Parameters:
- skip: number (default: 0)
- take: number (default: 10)
- modulId: uuid (optional) - filter by module
- status: string (optional) - DRAFT, SUBMITTED_FOR_REVIEW, UNDER_REVIEW, etc.

Response (200):
{
  "data": [ ... ],
  "total": 100,
  "skip": 0,
  "take": 10
}
```

### Get Item Details
```
GET /items/:id
Authorization: Bearer TOKEN

Response (200):
{
  "id": "uuid",
  "pertanyaan": "Question text",
  "jenis": "OBJEKTIF",
  "status": "DRAFT",
  "comments": [
    {
      "id": "uuid",
      "komentar": "Feedback from validator",
      "user": { ... }
    }
  ],
  "files": [ ... ]
}
```

### Update Item
```
PUT /items/:id
Authorization: Bearer TOKEN (PEMBANGUN_ITEM_SOALAN only)
Content-Type: application/json

{
  "pertanyaan": "Updated question",
  "jawaban": "Updated answer"
}

Response (200): Updated item
```

### Submit Item for Review
```
POST /items/:id/submit-review
Authorization: Bearer TOKEN (PEMBANGUN_ITEM_SOALAN only)

Response (200): { status: "SUBMITTED_FOR_REVIEW" }
```

### Delete Item
```
DELETE /items/:id
Authorization: Bearer TOKEN (PEMBANGUN_ITEM_SOALAN only)

Response (200): { success: true }
```

---

## ✅ Item Validation (Validator)

### Approve Item
```
POST /items/:id/approve
Authorization: Bearer TOKEN (PENGAJAR_VALIDATOR only)

Response (200): { status: "APPROVED" }
```

### Reject Item
```
POST /items/:id/reject
Authorization: Bearer TOKEN (PENGAJAR_VALIDATOR only)

Response (200): { status: "REJECTED" }
```

### Add Comment to Item
```
POST /items/:id/comment
Authorization: Bearer TOKEN (PENGAJAR_VALIDATOR only)
Content-Type: application/json

{
  "komentar": "This question needs revision because..."
}

Response (201):
{
  "id": "uuid",
  "itemId": "uuid",
  "komentar": "...",
  "user": { ... }
}
```

---

## 📄 Exam Sets (Set Generator)

### Generate Exam Set
```
POST /exam-sets/generate
Authorization: Bearer TOKEN (PEMBANGUN_SET_SOALAN only)
Content-Type: application/json

{
  "modulId": "uuid",
  "jsuSetId": "uuid"
}

Response (201):
{
  "id": "uuid",
  "nama": "Exam Set - Module Name",
  "status": "GENERATED",
  "totalSoalan": 20,
  "setItems": [
    {
      "nomorUrut": 1,
      "item": { ... }
    }
  ]
}
```

### List Exam Sets
```
GET /exam-sets?skip=0&take=10
Authorization: Bearer TOKEN

Response (200):
{
  "data": [ ... ],
  "total": 45,
  "skip": 0,
  "take": 10
}
```

### Get Exam Set Details
```
GET /exam-sets/:id
Authorization: Bearer TOKEN

Response (200):
{
  "id": "uuid",
  "nama": "Exam Set - Module Name",
  "status": "GENERATED",
  "setItems": [ ... ],
  "examSetVersions": [ ... ]
}
```

### Upload Exam Set Version
```
POST /exam-sets/:id/upload-version
Authorization: Bearer TOKEN (PEMBANGUN_SET_SOALAN only)
Content-Type: application/json

{
  "pdfPath": "/uploads/exam-set-1.pdf",
  "wordPath": "/uploads/exam-set-1.docx",
  "schemePath": "/uploads/answer-scheme-1.pdf"
}

Response (201):
{
  "id": "uuid",
  "setId": "uuid",
  "versi": 1,
  "pdfPath": "...",
  "wordPath": "...",
  "schemePath": "..."
}
```

### Finalize Exam Set
```
POST /exam-sets/:id/finalize
Authorization: Bearer TOKEN (PEMBANGUN_SET_SOALAN only)

Response (200): { status: "FINALIZED" }
```

### Archive Exam Set
```
POST /exam-sets/:id/archive
Authorization: Bearer TOKEN (ADMIN only)

Response (200): { status: "ARCHIVED" }
```

---

## 🔍 System Endpoints

### Health Check
```
GET /health

Response (200):
{
  "status": "UP",
  "timestamp": "2024-11-30T10:30:00.000Z",
  "environment": "development"
}
```

### API Info
```
GET /api

Response (200):
{
  "name": "Bank Soalan & JSU Management System API",
  "version": "1.0.0",
  "description": "...",
  "endpoints": { ... }
}
```

---

## ❌ Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Description of what went wrong",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized - invalid or missing token",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "This action requires one of the following roles: ADMIN",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "error": "Not Found"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

---

## 🧪 Example cURL Commands

### Register
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "nama": "Test User",
    "role": "ADMIN"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Get Modules (with token)
```bash
TOKEN="your_access_token"
curl -X GET "http://localhost:3000/moduls?skip=0&take=10" \
  -H "Authorization: Bearer $TOKEN"
```

### Create Module
```bash
TOKEN="your_access_token"
curl -X POST http://localhost:3000/moduls \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "kod": "MOD001",
    "nama": "Programming Basics",
    "learningOutcome": "Students will understand programming concepts",
    "kursusId": "uuid",
    "pensijilianId": "uuid",
    "kreditId": "uuid"
  }'
```

---

## 📊 Response Status Codes

| Status | Meaning |
|--------|---------|
| 200 | OK - Request succeeded |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid/missing token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 500 | Server Error - Internal server error |

---

## 🔄 Pagination

All list endpoints support pagination via query parameters:

```
GET /moduls?skip=20&take=10
```

Response format:
```json
{
  "data": [ ... ],
  "total": 100,
  "skip": 20,
  "take": 10
}
```

---

**Last Updated:** November 2024
**API Version:** 1.0.0
