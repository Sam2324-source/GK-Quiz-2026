# GK Quiz 2026 — Complete Project Documentation

---

## 1. Project Overview

### Purpose
A web-based General Knowledge quiz platform for students in grades 8-12. Students register, take a timed 50-question GK quiz, receive certificates, and appear on a leaderboard. Administrators manage questions, students, results, and quiz configuration.

### Main Features
- Student registration and JWT-authenticated login
- Timed 50-question quiz with auto-save and auto-submit
- Real-time answer grading with immediate correctness feedback
- Certificate generation (PDF with QR code)
- Leaderboard with top-3 highlights and sortable columns
- Admin dashboard with statistics and grade-wise charts
- Admin student management with view/delete
- Admin question CRUD with bulk CSV/Excel import
- Quiz configuration (start/end time)
- CSV/Excel export for results and leaderboard
- Responsive design with Tailwind CSS

### Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite 5, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | SQLite (via Prisma ORM) |
| Authentication | JWT (jsonwebtoken + bcryptjs) |
| PDF Generation | PDFKit + qrcode |
| File Upload | Multer |
| Spreadsheet | xlsx (SheetJS) |
| Validation | express-validator |
| Process Manager | PM2 |
| HTTP Security | helmet, cors, express-rate-limit |

### Folder Structure

```
GK Quiz/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema
│   │   ├── seed.js              # 50-question seed script
│   │   └── dev.db               # SQLite database file
│   ├── uploads/                 # Uploaded import files
│   └── src/
│       ├── index.js             # Express server entry point
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── adminController.js
│       │   ├── quizController.js
│       │   ├── resultController.js
│       │   └── certificateController.js
│       ├── routes/
│       │   ├── auth.js
│       │   ├── admin.js
│       │   ├── quiz.js
│       │   ├── result.js
│       │   └── certificate.js
│       ├── middleware/
│       │   ├── auth.js          # JWT verification
│       │   └── validate.js      # express-validator rules
│       └── utils/
│           └── helpers.js       # shuffleArray utility
├── frontend/
│   └── src/
│       ├── App.tsx              # Route definitions
│       ├── main.tsx             # React entry point
│       ├── pages/
│       │   ├── HomePage.tsx
│       │   ├── LoginPage.tsx
│       │   ├── RegisterPage.tsx
│       │   ├── StudentDashboard.tsx
│       │   ├── QuizPage.tsx
│       │   ├── ResultPage.tsx
│       │   └── admin/
│       │       ├── AdminLogin.tsx
│       │       ├── AdminDashboard.tsx
│       │       ├── AdminStudents.tsx
│       │       ├── AdminQuestions.tsx
│       │       ├── AdminResults.tsx
│       │       ├── AdminLeaderboard.tsx
│       │       └── AdminQuizConfig.tsx
│       ├── components/
│       │   ├── Navbar.tsx
│       │   ├── Footer.tsx
│       │   ├── ProtectedRoute.tsx
│       │   └── AdminRoute.tsx
│       ├── context/
│       │   └── AuthContext.tsx
│       └── utils/
│           └── api.ts           # Axios instance with interceptors
├── ecosystem.config.cjs         # PM2 configuration
├── start-gk-quiz.bat
├── stop-gk-quiz.bat
└── restart-gk-quiz.bat
```

---

## 2. Frontend Documentation

### 2.1 Landing Page (HomePage)

| Property | Value |
|----------|-------|
| File | `frontend/src/pages/HomePage.tsx` |
| Route | `/` |
| Purpose | Marketing/landing page with hero, about, topics, stats, rules, FAQ, contact |
| Components used | Navbar, Footer |
| API calls | None (purely static content) |
| Dependencies | react-router-dom, lucide-react |
| Lines | 304 |

### 2.2 Register

| Property | Value |
|----------|-------|
| File | `frontend/src/pages/RegisterPage.tsx` |
| Route | `/register` |
| Purpose | Student registration form with full validation |
| Components used | Navbar, Footer, AuthContext (useAuth) |
| API calls | `POST /api/auth/register` |
| State | Form fields, loading, errors |
| Dependencies | react-router-dom, react-hot-toast, lucide-react |

### 2.3 Login

| Property | Value |
|----------|-------|
| File | `frontend/src/pages/LoginPage.tsx` |
| Route | `/login` |
| Purpose | Student login (email or mobile) |
| Components used | Navbar, Footer, AuthContext (useAuth) |
| API calls | `POST /api/auth/login` (via AuthContext) |
| State | Credential, password, loading, errors |
| Dependencies | react-router-dom, react-hot-toast, lucide-react |

### 2.4 Student Dashboard

| Property | Value |
|----------|-------|
| File | `frontend/src/pages/StudentDashboard.tsx` |
| Route | `/dashboard` (ProtectedRoute) |
| Purpose | Shows student profile, quiz status, instructions, start button |
| Components used | Navbar, Footer, ProtectedRoute, AuthContext |
| API calls | `GET /api/quiz/config`, `GET /api/results/my`, `POST /api/quiz/start` |
| State | Config, result, quiz mode, loading |
| Dependencies | react-router-dom, lucide-react |

### 2.5 Quiz Page

| Property | Value |
|----------|-------|
| File | `frontend/src/pages/QuizPage.tsx` |
| Route | `/quiz` (ProtectedRoute) |
| Purpose | Active quiz: 25-min timer, question palette, MCQ, auto-save, auto-submit |
| Components used | Navbar, ProtectedRoute, AuthContext |
| API calls | `GET /api/quiz/questions/:attemptId`, `POST /api/quiz/answer`, `POST /api/quiz/submit` |
| State | Questions, answers, timer, current question, attemptId, loading |
| Important functions | `handleSelectOption`, `saveAnswerToServer`, `handleSubmit`, `getOptionLetter` |
| Dependencies | react-router-dom, react-hot-toast, lucide-react |

### 2.6 Result Page

| Property | Value |
|----------|-------|
| File | `frontend/src/pages/ResultPage.tsx` |
| Route | `/result` (ProtectedRoute) |
| Purpose | Displays score, percentage, breakdown, certificate download |
| Components used | Navbar, Footer, ProtectedRoute, AuthContext |
| API calls | `GET /api/results/my`, `GET /api/certificate/generate/:attemptId` |
| State | Result data, loading |
| Dependencies | react-router-dom, lucide-react, html2canvas (optional) |

### 2.7 Admin Login

| Property | Value |
|----------|-------|
| File | `frontend/src/pages/admin/AdminLogin.tsx` |
| Route | `/admin` |
| Purpose | Admin authentication with email/password |
| Components used | None (standalone) |
| API calls | `POST /api/admin/login` |
| State | Email, password, loading, error |
| Dependencies | react-router-dom, react-hot-toast, lucide-react |

### 2.8 Admin Dashboard

| Property | Value |
|----------|-------|
| File | `frontend/src/pages/admin/AdminDashboard.tsx` |
| Route | `/admin/dashboard` (AdminRoute) |
| Purpose | Overview stats: registrations, participants, highest score, average, grade chart |
| Components used | AdminRoute, sidebar nav |
| API calls | `GET /api/admin/dashboard` |
| State | Stats object, sidebar visibility |
| Dependencies | react-router-dom, lucide-react |

### 2.9 Admin Students

| Property | Value |
|----------|-------|
| File | `frontend/src/pages/admin/AdminStudents.tsx` |
| Route | `/admin/students` (AdminRoute) |
| Purpose | Search/filter/view/delete students with profile modal and confirmation dialogs |
| Components used | AdminRoute, sidebar nav |
| API calls | `GET /api/admin/students`, `GET /api/admin/students/:id`, `DELETE /api/admin/students/:id` |
| State | Students list, pagination, search filters, modal state, delete target |
| Dependencies | react-router-dom, lucide-react, react-hot-toast |

### 2.10 Admin Questions

| Property | Value |
|----------|-------|
| File | `frontend/src/pages/admin/AdminQuestions.tsx` |
| Route | `/admin/questions` (AdminRoute) |
| Purpose | CRUD for questions, bulk import, filter by difficulty/topic |
| Components used | AdminRoute, sidebar nav |
| API calls | `GET /api/admin/questions`, `POST /api/admin/questions`, `PUT /api/admin/questions/:id`, `DELETE /api/admin/questions/:id`, `POST /api/admin/questions/import` |
| State | Questions list, pagination, form state, edit/create modal |
| Dependencies | react-router-dom, lucide-react, react-hot-toast |

### 2.11 Admin Results

| Property | Value |
|----------|-------|
| File | `frontend/src/pages/admin/AdminResults.tsx` |
| Route | `/admin/results` (AdminRoute) |
| Purpose | View all completed results with search and CSV/Excel export |
| Components used | AdminRoute, sidebar nav |
| API calls | `GET /api/results/all`, `GET /api/admin/results/export` |
| State | Results list, loading, search |
| Dependencies | react-router-dom, lucide-react |

### 2.12 Admin Leaderboard

| Property | Value |
|----------|-------|
| File | `frontend/src/pages/admin/AdminLeaderboard.tsx` |
| Route | `/admin/leaderboard` (AdminRoute) |
| Purpose | Ranked leaderboard with top-3 cards, sortable columns, CSV/Excel export |
| Components used | AdminRoute, sidebar nav |
| API calls | `GET /api/admin/leaderboard`, `GET /api/admin/leaderboard/export/csv`, `GET /api/admin/leaderboard/export/excel` |
| State | Entries list, pagination, search, sort, grade filter |
| Dependencies | react-router-dom, lucide-react |

### 2.13 Admin Quiz Config

| Property | Value |
|----------|-------|
| File | `frontend/src/pages/admin/AdminQuizConfig.tsx` |
| Route | `/admin/quiz-config` (AdminRoute) |
| Purpose | Set quiz date/time window |
| Components used | AdminRoute, sidebar nav |
| API calls | `GET /api/quiz/config`, `POST /api/admin/quiz/configure` |
| State | Config form fields, loading |
| Dependencies | react-router-dom, lucide-react, react-hot-toast |

### 2.14 Reusable Components

#### Navbar (`frontend/src/components/Navbar.tsx`)
- **Lines:** 74
- **Purpose:** Top navigation bar with logo, links (Home/Register/Login/Dashboard), responsive hamburger menu
- **Behavior:** Hides on admin routes; shows logout when authenticated
- **Dependencies:** lucide-react, react-router-dom, AuthContext

#### Footer (`frontend/src/components/Footer.tsx`)
- **Lines:** 59
- **Purpose:** Site footer with links, contact info, copyright
- **Behavior:** Hides on admin routes and quiz page
- **Dependencies:** lucide-react, react-router-dom

#### ProtectedRoute (`frontend/src/components/ProtectedRoute.tsx`)
- **Lines:** 22
- **Purpose:** Guards student routes; redirects to /login if not authenticated
- **Behavior:** Shows loading spinner while AuthContext resolves
- **Dependencies:** react-router-dom, AuthContext, lucide-react

#### AdminRoute (`frontend/src/components/AdminRoute.tsx`)
- **Lines:** 42
- **Purpose:** Guards admin routes; validates admin JWT via /admin/dashboard API call
- **Behavior:** Shows loading spinner; redirects to /admin on invalid/expired token
- **Dependencies:** react-router-dom, api utility, lucide-react

### 2.15 Auth Context (`frontend/src/context/AuthContext.tsx`)

| Property | Value |
|----------|-------|
| Lines | 85 |
| Purpose | Global auth state for students (token, student object) |
| Exports | `AuthProvider`, `useAuth` |
| State | `student`, `token`, `loading` |
| Functions | `login(credential, password)`, `logout()`, `fetchProfile(token)` |
| Storage | `localStorage.getItem('token')` |
| Response handling | Reads `res.data.data.token` and `res.data.data.student` |

### 2.16 API Utility (`frontend/src/utils/api.ts`)

| Property | Value |
|----------|-------|
| Lines | 32 |
| Purpose | Axios instance with baseURL `/api`, auto-attaches Bearer token, handles 401 |
| Interceptors | Request: adds `Authorization` header from `token` or `adminToken` in localStorage |
| | Response: on 401, clears tokens and redirects to `/login` or `/admin` |

---

## 3. Backend Documentation

### 3.1 Server Entry Point (`backend/src/index.js`)

| Property | Value |
|----------|-------|
| Lines | 68 |
| Purpose | Express server setup: middleware (helmet, cors, rate-limit, JSON parser), route mounting, static files |
| Middleware | `helmet()`, `cors({ origin, credentials })`, `express.json({ limit: '10mb' })`, `rate-limit (100/15min)`, `express.static('uploads')` |
| Routes mounted | `/api/auth`, `/api/quiz`, `/api/admin`, `/api/results`, `/api/certificate` |
| Health endpoint | `GET /api/health` returns `{ status: 'ok', timestamp }` |
| Port | `process.env.PORT` or 5000 |

### 3.2 Auth Controller (`backend/src/controllers/authController.js`)

**Lines:** 97

#### `register`
- **Method:** POST | **Route:** `/api/auth/register`
- **Middleware:** `registerValidation`
- **Request body:**
  ```json
  { "fullName": "string", "grade": 10, "schoolName": "string", "email": "string", "mobile": "string", "password": "string", "confirmPassword": "string", "termsAccepted": true }
  ```
- **Response (201):**
  ```json
  { "success": true, "message": "Registration successful", "data": { "student": { ... }, "token": "jwt..." } }
  ```
- **Error responses:** 400 (validation/duplicate email/duplicate mobile), 500 (server error)
- **Auth:** None
- **Validation:** express-validator (name min 2, grade 8-12, email format, mobile regex `^[6-9]\d{9}$`, password min 6, passwords match, terms accepted)
- **DB operations:** `prisma.student.findUnique({ where: { email } })`, `prisma.student.findUnique({ where: { mobile } })`, `prisma.student.create()`
- **Security:** bcryptjs hash with salt 10, password excluded from response

#### `login`
- **Method:** POST | **Route:** `/api/auth/login`
- **Middleware:** `loginValidation`
- **Request body:** `{ "credential": "email or mobile", "password": "string" }`
- **Response (200):**
  ```json
  { "success": true, "message": "Login successful", "data": { "student": { ... }, "token": "jwt..." } }
  ```
- **Error responses:** 401 (invalid credentials - same message for wrong user/password to prevent enumeration)
- **Auth:** None
- **DB operations:** `prisma.student.findFirst({ where: { OR: [{ email }, { mobile }] } })`

### 3.3 Admin Controller (`backend/src/controllers/adminController.js`)

**Lines:** 652

| Function | Method | Route | Auth | Purpose |
|----------|--------|-------|------|---------|
| `adminLogin` | POST | `/api/admin/login` | None | Verify ADMIN_EMAIL/ADMIN_PASSWORD env vars, create admin if missing |
| `getDashboardStats` | GET | `/api/admin/dashboard` | adminAuth | Aggregate stats: registrations, participants, highest score, avg, grade-wise |
| `getStudents` | GET | `/api/admin/students` | adminAuth | Paginated student list with search (name/school/email/mobile/grade) |
| `getStudentById` | GET | `/api/admin/students/:id` | adminAuth | Full student profile with attempts and certificates |
| `deleteStudent` | DELETE | `/api/admin/students/:id` | adminAuth | Cascading delete in transaction (certificates -> answers -> attempts -> student) |
| `getQuestions` | GET | `/api/admin/questions` | adminAuth | Paginated question list with difficulty/topic filter |
| `createQuestion` | POST | `/api/admin/questions` | adminAuth | Create single question with validation |
| `updateQuestion` | PUT | `/api/admin/questions/:id` | adminAuth | Update existing question |
| `deleteQuestion` | DELETE | `/api/admin/questions/:id` | adminAuth | Delete single question |
| `bulkImportQuestions` | POST | `/api/admin/questions/import` | adminAuth | Upload CSV/Excel, parse with xlsx, validate each row |
| `configureQuiz` | POST | `/api/admin/quiz/configure` | adminAuth | Set quiz date/time window (deactivates old configs automatically) |
| `exportResults` | GET | `/api/admin/results/export` | adminAuth | Download all results as .xlsx |
| `getLeaderboard` | GET | `/api/admin/leaderboard` | adminAuth | Paginated leaderboard with search, sort, grade filter |
| `getLeaderboardCSV` | GET | `/api/admin/leaderboard/export/csv` | adminAuth | Download leaderboard as .xlsx |
| `exportLeaderboardExcel` | GET | `/api/admin/leaderboard/export/excel` | adminAuth | Download leaderboard as .xlsx |

### 3.4 Quiz Controller (`backend/src/controllers/quizController.js`)

**Lines:** 328

| Function | Method | Route | Auth | Purpose |
|----------|--------|-------|------|---------|
| `getQuizConfig` | GET | `/api/quiz/config` | authMiddleware | Get active quiz config (startTime, endTime) |
| `startQuiz` | POST | `/api/quiz/start` | authMiddleware | Create new attempt (or resume existing), return 50 question IDs |
| `getQuestions` | GET | `/api/quiz/questions/:attemptId` | authMiddleware | Get all 50 questions with options and correctAnswer for this attempt |
| `saveAnswer` | POST | `/api/quiz/answer` | authMiddleware | Save/update answer, grade immediately, update score |
| `submitQuiz` | POST | `/api/quiz/submit` | authMiddleware | Finalize attempt, calculate score/time, generate certificate |

**Key logic:**
- `startQuiz`: Checks time window, checks for existing completed attempt (blocks re-taking), checks for in-progress (resumes it)
- `saveAnswer`: Comparison `question.correctAnswer === selectedAnswer` (both single letters A-D)
- `submitQuiz`: Recalculates score from answers, auto-creates Certificate record

### 3.5 Result Controller (`backend/src/controllers/resultController.js`)

**Lines:** 154

| Function | Method | Route | Auth | Purpose |
|----------|--------|-------|------|---------|
| `getMyResult` | GET | `/api/results/my` | authMiddleware | Student's latest completed attempt with all answers + certificate |
| `getAllResults` | GET | `/api/results/all` | adminAuth | All completed results with search, grade filter, sorting, pagination |

### 3.6 Certificate Controller (`backend/src/controllers/certificateController.js`)

**Lines:** 239

| Function | Method | Route | Auth | Purpose |
|----------|--------|-------|------|---------|
| `generateCertificate` | GET | `/api/certificate/generate/:attemptId` | authMiddleware | Generate/download PDF certificate (A4 landscape, QR code, school branding) |

### 3.7 Route Files

| File | Lines | Routes mounted at |
|------|-------|-------------------|
| `backend/src/routes/auth.js` | 35 | `/api/auth` |
| `backend/src/routes/admin.js` | 68 | `/api/admin` |
| `backend/src/routes/quiz.js` | 18 | `/api/quiz` |
| `backend/src/routes/result.js` | 9 | `/api/results` |
| `backend/src/routes/certificate.js` | 8 | `/api/certificate` |

### 3.8 Middleware

#### Auth (`backend/src/middleware/auth.js`)

| Function | Purpose | When used |
|----------|---------|-----------|
| `authMiddleware` | Verifies student JWT, attaches `req.student` | Quiz, result, certificate, auth/me routes |
| `adminAuth` | Verifies admin JWT, checks `role === "admin"`, attaches `req.admin` | All admin routes |

**Token format:** `Authorization: Bearer <jwt>` | JWT payload: `{ id, email, role }` | Secret: `process.env.JWT_SECRET`

#### Validation (`backend/src/middleware/validate.js`)

| Export | Purpose |
|--------|---------|
| `registerValidation` | 8 field validators + `handleValidationErrors` |
| `loginValidation` | 2 field validators (credential, password) + `handleValidationErrors` |
| `questionValidation` | 7 field validators (questionText, optionA-D, correctAnswer, difficulty, topic) + `handleValidationErrors` |
| `handleValidationErrors` | Parses `validationResult(req)` and returns 400 with field-level errors |

### 3.9 Utilities (`backend/src/utils/helpers.js`)

| Export | Lines | Purpose |
|--------|-------|---------|
| `shuffleArray` | 17 | Fisher-Yates shuffle algorithm (creates a copy, does not mutate original) |

---

## 4. Database Documentation

### 4.1 Entity-Relationship Overview

```
Admin (1)  -- standalone auth table
Student (1) --< QuizAttempt (0..N) --< Answer (0..N)
              |         |
              |         +-- Certificate (0..1)
              |
              +-- Certificate (0..N)

QuizConfig (1) -- standalone configuration table
Question (1) --< Answer (0..N)
```

### 4.2 Model: Admin

| Field | Type | Constraints |
|-------|------|-------------|
| id | Int | PK, auto-increment |
| email | String | @unique |
| password | String | Required (bcrypt hash) |
| createdAt | DateTime | @default(now()) |

### 4.3 Model: Student

| Field | Type | Constraints |
|-------|------|-------------|
| id | Int | PK, auto-increment |
| fullName | String | Required |
| grade | Int | Required |
| schoolName | String | Required |
| email | String | @unique |
| mobile | String | @unique |
| password | String | Required (bcrypt hash) |
| termsAccepted | Boolean | @default(false) |
| createdAt | DateTime | @default(now()) |

**Relations:** `attempts QuizAttempt[]`, `certificates Certificate[]`

### 4.4 Model: QuizConfig

| Field | Type | Constraints |
|-------|------|-------------|
| id | Int | PK, auto-increment |
| quizDate | DateTime | Required |
| startTime | DateTime | Required |
| endTime | DateTime | Required |
| isActive | Boolean | @default(true) |
| createdAt | DateTime | @default(now()) |

**No relations.** Standalone table.

### 4.5 Model: Question

| Field | Type | Constraints |
|-------|------|-------------|
| id | Int | PK, auto-increment |
| questionText | String | Required |
| optionA | String | Required |
| optionB | String | Required |
| optionC | String | Required |
| optionD | String | Required |
| correctAnswer | String | Letter A-D |
| difficulty | String | EASY/MEDIUM/HARD |
| topic | String | One of 16 valid topics |
| createdAt | DateTime | @default(now()) |

**Relations:** `answers Answer[]`

### 4.6 Model: QuizAttempt

| Field | Type | Constraints |
|-------|------|-------------|
| id | Int | PK, auto-increment |
| studentId | Int | FK -> Student.id |
| startTime | DateTime | Required |
| endTime | DateTime? | Nullable |
| score | Int | @default(0) |
| percentage | Float | @default(0) |
| totalQuestions | Int | @default(50) |
| answeredQuestions | Int | @default(0) |
| isCompleted | Boolean | @default(false) |
| timeTaken | Int | @default(0) |
| createdAt | DateTime | @default(now()) |

**Relations:** `student Student`, `answers Answer[]`, `certificate Certificate?`

### 4.7 Model: Answer

| Field | Type | Constraints |
|-------|------|-------------|
| id | Int | PK, auto-increment |
| attemptId | Int | FK -> QuizAttempt.id |
| questionId | Int | FK -> Question.id |
| selectedAnswer | String? | Nullable |
| isCorrect | Boolean | @default(false) |

**Relations:** `attempt QuizAttempt`, `question Question`

### 4.8 Model: Certificate

| Field | Type | Constraints |
|-------|------|-------------|
| id | Int | PK, auto-increment |
| certificateId | String | @unique @default(uuid()) |
| studentId | Int | FK -> Student.id |
| attemptId | Int | @unique, FK -> QuizAttempt.id |
| score | Int | Required |
| percentage | Float | Required |
| issuedAt | DateTime | @default(now()) |

**Relations:** `student Student`, `attempt QuizAttempt`

---

## 5. API Documentation

### 5.1 Authentication Endpoints

#### POST /api/auth/register
```
Request:  { "fullName": "John Doe", "grade": 10, "schoolName": "HS", "email": "j@test.com", "mobile": "9876543210", "password": "pass123", "confirmPassword": "pass123", "termsAccepted": true }
Success:  201 { "success": true, "message": "Registration successful", "data": { "student": {...}, "token": "jwt..." } }
Error 400: { "success": false, "message": "Validation failed", "errors": [...] }
Error 400: { "success": false, "message": "Email already registered" }
Error 400: { "success": false, "message": "Mobile number already registered" }
Auth: None
```

#### POST /api/auth/login
```
Request:  { "credential": "j@test.com", "password": "pass123" }
Success:  200 { "success": true, "message": "Login successful", "data": { "student": {...}, "token": "jwt..." } }
Error 401: { "success": false, "message": "Invalid credentials" }
Auth: None
```

#### GET /api/auth/me
```
Headers:  Authorization: Bearer <token>
Success:  200 { "success": true, "data": { "id": 1, "fullName": "...", ... } }
Error 401: { "success": false, "message": "Access denied. No token provided." }
Error 404: { "success": false, "message": "Student not found" }
Auth: authMiddleware (student JWT)
```

### 5.2 Admin Endpoints

#### POST /api/admin/login
```
Request:  { "email": "admin@gkquiz2026.com", "password": "Admin@2026" }
Success:  200 { "success": true, "data": { "admin": {...}, "token": "jwt..." } }
Error 401: { "success": false, "message": "Invalid admin credentials" }
Auth: None
```

#### GET /api/admin/dashboard
```
Success:  200 { "success": true, "data": { "totalRegistrations": 100, "totalParticipants": 50, "highestScore": {...}, "averageScore": 25.5, "gradeWiseCounts": {"Grade 10": 30, ...} } }
Auth: adminAuth
```

#### GET /api/admin/students?page=1&limit=20&search=john
```
Success:  200 { "success": true, "data": { "students": [...], "pagination": { "total": 100, "page": 1, "limit": 20, "totalPages": 5 } } }
Auth: adminAuth
```

#### GET /api/admin/students/:id
```
Success:  200 { "success": true, "data": { "student": {...}, "attempts": [...], "certificate": [...], "quizStatus": "Completed" } }
Error 404: { "success": false, "message": "Student not found" }
Auth: adminAuth
```

#### DELETE /api/admin/students/:id
```
Success:  200 { "success": true, "message": "Student and all related records deleted" }
Error 404: { "success": false, "message": "Student not found" }
Auth: adminAuth
```

#### GET /api/admin/leaderboard?page=1&limit=20&search=&grade=&sortBy=score&sortOrder=desc
```
Success:  200 { "success": true, "data": { "leaderboard": [{"rank": 1, "student": {...}, "score": 48, "percentage": 96, "timeTaken": 120, "submittedAt": "...", "certificateId": "uuid"}], "pagination": {...} } }
Auth: adminAuth
```

#### GET /api/admin/leaderboard/export/csv (returns .xlsx file)
#### GET /api/admin/leaderboard/export/excel (returns .xlsx file)
```
Success:  200 (binary .xlsx file download)
Auth: adminAuth
```

#### GET /api/admin/questions?page=1&limit=20&difficulty=&topic=
```
Success:  200 { "success": true, "data": { "questions": [...], "pagination": {...} } }
Auth: adminAuth
```

#### POST /api/admin/questions
```
Request:  { "questionText": "...", "optionA": "...", "optionB": "...", "optionC": "...", "optionD": "...", "correctAnswer": "A", "difficulty": "EASY", "topic": "SCIENCE" }
Success:  201 { "success": true, "message": "Question created", "data": {...} }
Error 400: { "success": false, "message": "Validation failed", "errors": [...] }
Auth: adminAuth + questionValidation
```

#### PUT /api/admin/questions/:id
```
Request:  { same fields as POST }
Success:  200 { "success": true, "message": "Question updated", "data": {...} }
Error 404: { "success": false, "message": "Question not found" }
Auth: adminAuth + questionValidation
```

#### DELETE /api/admin/questions/:id
```
Success:  200 { "success": true, "message": "Question deleted" }
Error 404: { "success": false, "message": "Question not found" }
Auth: adminAuth
```

#### POST /api/admin/questions/import
```
Request:  multipart/form-data with "file" field (CSV or .xlsx)
Success:  200 { "success": true, "message": "Imported 50 questions successfully", "data": { "created": 50, "errors": [], "totalRows": 50 } }
Auth: adminAuth
```

#### POST /api/admin/quiz/configure
```
Request:  { "quizDate": "2026-07-19T00:00:00.000Z", "startTime": "2026-07-19T08:00:00.000Z", "endTime": "2026-07-19T18:00:00.000Z" }
Success:  201 { "success": true, "message": "Quiz configured successfully", "data": {...} }
Auth: adminAuth
```

#### GET /api/admin/results/export (returns .xlsx file)
```
Success:  200 (binary .xlsx file download)
Auth: adminAuth
```

### 5.3 Quiz Endpoints

#### GET /api/quiz/config
```
Success:  200 { "success": true, "data": { "id": 1, "startTime": "...", "endTime": "...", "isActive": true } }
Error 404: { "success": false, "message": "No active quiz configuration found" }
Auth: authMiddleware
```

#### POST /api/quiz/start
```
Request:  {} (empty body)
Success:  201 { "success": true, "message": "Quiz started successfully", "data": { "attemptId": 1, "questionIds": [1,2,3...50], "startTime": "..." } }
Error 400: { "success": false, "message": "Quiz has ended" }
Error 400: { "success": false, "message": "Quiz has not started yet..." }
Error 400: { "success": false, "message": "You have already completed this quiz" }
Success (resume): 200 { "success": true, "message": "Resuming your quiz", "data": { "attemptId": 1 } }
Auth: authMiddleware
```

#### GET /api/quiz/questions/:attemptId
```
Success:  200 { "success": true, "data": { "questions": [{...50 questions with correctAnswer and selectedAnswer}], "attempt": {"id": 1, "startTime": "...", "isCompleted": false, "answeredQuestions": 0} } }
Error 404: { "success": false, "message": "Quiz attempt not found" }
Auth: authMiddleware
```

#### POST /api/quiz/answer
```
Request:  { "attemptId": 1, "questionId": 5, "selectedAnswer": "C" }
Success:  200 { "success": true, "message": "Answer saved", "data": { "answerId": 1, "isCorrect": true, "selectedAnswer": "C" } }
Error 400: { "success": false, "message": "Quiz attempt not found or already submitted" }
Auth: authMiddleware
```

#### POST /api/quiz/submit
```
Request:  { "attemptId": 1 }
Success:  200 { "success": true, "message": "Quiz submitted successfully", "data": { "score": 35, "percentage": 70, "totalQuestions": 50, "timeTaken": 840, "certificateId": "uuid" } }
Error 400: { "success": false, "message": "Quiz already submitted" }
Auth: authMiddleware
```

### 5.4 Result Endpoints

#### GET /api/results/my
```
Success:  200 { "success": true, "data": { "student": {...}, "attempt": {"score": 35, ...}, "answers": [{...50 answers with correctAnswer, selectedAnswer, isCorrect}], "certificate": {...} } }
Error 404: { "success": false, "message": "No completed quiz attempt found" }
Auth: authMiddleware
```

#### GET /api/results/all?page=1&limit=20&search=&grade=&sortBy=score&sortOrder=desc
```
Success:  200 { "success": true, "data": { "results": [...], "pagination": {...} } }
Auth: adminAuth
```

### 5.5 Certificate Endpoint

#### GET /api/certificate/generate/:attemptId
```
Success:  200 (binary PDF)
Error 404: { "success": false, "message": "Quiz attempt not found" }
Error 400: { "success": false, "message": "Quiz not completed yet" }
Auth: authMiddleware
```

