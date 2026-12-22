# AI Interview Coach & Career Guide

A modern, production-grade full-stack MERN application powered by **Google Gemini AI** that transforms career preparation into an interactive, adaptive, and personalized journey.

The platform ingests resumes (PDF, DOCX, TXT) and target Job Descriptions, runs comparative AI skill-gap evaluations, conducts dynamic adaptive mock interviews, provides answer-by-answer critique, logs performance history with rich analytics, and generates a personalized week-by-week career acceleration roadmap.

---

## Key Features

1. **Secure JWT Authentication & Strict User Data Isolation**:
   - Register, Login, and development-safe Password Reset flows.
   - Passwords securely hashed with `bcryptjs`.
   - Every single database record (`Resume`, `JobDescription`, `SkillGap`, `Interview`, `CareerRoadmap`) is strictly scoped by `userId`.
   - Zero cross-user data leakage: new users start with pristine, dedicated empty states.

2. **Resume Ingestion & Parsing**:
   - Upload PDF, DOCX, and TXT resumes.
   - Text parsed server-side using `pdf-parse` and `mammoth`.
   - Gemini AI extracts technical skills, tools, and an executive profile summary.

3. **Job Description (JD) Input**:
   - **Method 1**: Paste or type JD text directly.
   - **Method 2**: Upload job posting documents (PDF, DOCX, TXT).
   - Instant extraction of target role, company, and key requirements.

4. **Deep Skill Gap Analysis**:
   - Compares candidate resume against target JD using Gemini AI.
   - Returns quantified **Match Score (0-100%)**, **Present Skills**, and **Missing Skills**.
   - Categorized domain breakdowns (Frontend, Backend, Cloud, Databases, Architecture).
   - Strategic AI recommendations to bridge gaps.

5. **Adaptive AI Mock Interview**:
   - Calibrated questions generated specifically for the target role, JD requirements, and detected skill gaps.
   - **Adaptive Difficulty**: If a candidate performs poorly on a topic (score < 65), subsequent questions drill down on that weak area; if the candidate excels, the system tests broader JD competencies.
   - Configurable session length (default: 5 questions).

6. **Instant Gemini Answer Evaluation**:
   - Rigorous evaluation on relevance, technical correctness, completeness, and clarity.
   - Provides granular score (0-100), detailed feedback, strengths, weaknesses, and a pro-tip improvement suggestion.

7. **Voice-Answer Input (Web Speech API)**:
   - Optional speech-to-text input via browser Web Speech API.
   - Record spoken answers with live microphone transcription and insert into the response field.

8. **Comprehensive Results & Debrief**:
   - Final interview performance report with overall mastery score and average score.
   - Identified strengths and weak areas.
   - Granular question-by-question review with candidate answers and AI critiques.

9. **Interview History & Analytics Dashboard**:
   - Executive dashboard displaying Total Interviews, Average Score, Highest Score, Latest Score, and JD Match.
   - Recharts visual tracking of interview score progression over time.
   - Skill readiness bar chart.
   - Recent interview log and weak skill tags.
   - Pristine empty states for newly registered accounts.

10. **Personalized Career Roadmap**:
    - Synthesizes user resume, target JD, missing skills, and mock interview performance into a 4-week milestone curriculum.
    - Each week includes: Focus Area, Learning Objectives, Skills to Master, Hands-On Practice Activities, Capstone Project Milestone, Interview Readiness Focus, and Recommended Resources.
    - Empty state displayed when no analysis or interview has occurred yet (never shows generic/hardcoded roadmaps).

---

## Technology Stack

- **Frontend**:
  - React 18
  - Vite
  - Tailwind CSS (Modern dark slate theme)
  - React Router v6
  - Axios (with JWT interceptors)
  - Recharts (Score progression & skill readiness charts)
  - Lucide React (Icons)
  - Web Speech API (Microphone speech-to-text)

- **Backend**:
  - Node.js (v18+)
  - Express.js
  - MongoDB Atlas / Mongoose
  - JSON Web Tokens (JWT) & bcryptjs
  - Multer (File uploads)
  - pdf-parse & mammoth (Document text extraction)

- **AI Engine**:
  - Google Gemini API (`@google/generative-ai`)
  - Configurable model via `GEMINI_MODEL` (e.g., `gemini-3.6-flash`)

---

## Architecture & Directory Structure

```
ai-interview-coach/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── charts/          # Recharts visualizations (ScoreChart, SkillBarChart, SkillRadarChart)
│   │   │   ├── common/          # Reusable UI (Navbar, Sidebar, Button, Card, Badge, ProgressBar, etc.)
│   │   │   └── interview/       # Interview widgets (QuestionCard, FeedbackCard, VoiceRecorder)
│   │   ├── context/             # AuthContext with token persistence
│   │   ├── hooks/               # useAuth, useSpeechRecognition
│   │   ├── layouts/             # DashboardLayout, AuthLayout
│   │   ├── pages/               # All 11 application pages + 404
│   │   ├── services/            # Axios API wrappers (auth, resume, jobs, gap, interview, dashboard, roadmap)
│   │   ├── App.jsx              # Central router with protected routes
│   │   ├── index.css            # Tailwind directives & styles
│   │   └── main.jsx             # React DOM root
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/
│   ├── config/                  # MongoDB connection & Gemini AI configuration
│   ├── controllers/             # Express controllers for Auth, Resumes, Jobs, Gap, Interview, Dashboard, Roadmap
│   ├── middleware/              # JWT auth guard, Multer upload validator, error handlers
│   ├── models/                  # Mongoose schemas (User, Resume, JobDescription, SkillGap, Interview, CareerRoadmap)
│   ├── routes/                  # Express REST API routes
│   ├── services/                # Gemini AI prompts & Document parser (PDF/DOCX/TXT)
│   ├── uploads/                 # Temporary upload staging directory
│   ├── package.json
│   └── server.js                # Express app entrypoint & /api/health
│
├── .env.example
├── .gitignore
├── README.md
└── package.json                 # Root script runner (concurrently)
```

---

## Prerequisites

1. **Node.js**: `v18.0.0` or higher (tested on Node v23.6.0).
2. **MongoDB**:
   - A local MongoDB instance (`mongodb://localhost:27017/ai-interview-coach`), OR
   - A free **MongoDB Atlas** cloud cluster URI.
3. **Google Gemini API Key**:
   - Obtain a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

---

## Environment Configuration

### 1. Root & Server `.env`
Create a `.env` file in the `server/` directory (or copy `server/.env.example` to `server/.env`):

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-interview-coach
JWT_SECRET=your_jwt_secret_key_change_in_production_987654321
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.6-flash
CLIENT_URL=http://localhost:5173
```

#### MongoDB Atlas Setup (Optional Cloud Database):
If you prefer MongoDB Atlas instead of a local MongoDB:
1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com).
2. Under **Database Access**, create a user with read/write permissions.
3. Under **Network Access**, whitelist your IP address (or `0.0.0.0/0` for development).
4. Copy the connection string and paste it into `MONGODB_URI`:
   ```
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/ai-interview-coach?retryWrites=true&w=majority
   ```

#### Google Gemini API Setup:
1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Click **Create API Key**.
3. Set `GEMINI_API_KEY=your_actual_key` in `server/.env`.
4. Choose a modern model such as `gemini-3.6-flash` via `GEMINI_MODEL`.

---

## Installation & Running in VS Code

### Option 1: Run All with Single Command (Recommended)

From the project root directory:

```bash
# 1. Install all dependencies for root, server, and client
npm run install:all

# 2. Start both backend and frontend concurrently
npm run dev
```

### Option 2: Run Server and Client Separately

**Terminal 1 (Backend Server):**
```bash
cd server
npm install
npm run dev
```
Backend will start on: **`http://localhost:5000`**  
Health check endpoint: **`http://localhost:5000/api/health`**

**Terminal 2 (Frontend Client):**
```bash
cd client
npm install
npm run dev
```
Frontend will start on: **`http://localhost:5173`**

---

## REST API Endpoints Overview

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/health` | Server, DB, & AI health check | No |
| `POST` | `/api/auth/register` | Register new user account | No |
| `POST` | `/api/auth/login` | Log in and receive JWT token | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes |
| `POST` | `/api/auth/forgot-password` | Generate dev-safe reset token & link | No |
| `POST` | `/api/auth/reset-password/:token` | Reset password using token | No |
| `POST` | `/api/resume/upload` | Upload & parse resume (PDF, DOCX, TXT) | Yes |
| `GET` | `/api/resume` | List all user resumes | Yes |
| `DELETE` | `/api/resume/:id` | Delete resume | Yes |
| `POST` | `/api/jobs` | Create JD from pasted text | Yes |
| `POST` | `/api/jobs/upload` | Create JD from uploaded file | Yes |
| `GET` | `/api/jobs` | List all user JDs | Yes |
| `DELETE` | `/api/jobs/:id` | Delete JD | Yes |
| `POST` | `/api/gap/analyze` | Run Gemini AI skill-gap analysis | Yes |
| `GET` | `/api/gap/latest` | Fetch user's latest skill gap analysis | Yes |
| `POST` | `/api/interview/start` | Initialize adaptive mock interview | Yes |
| `GET` | `/api/interview/history` | List all past interviews for user | Yes |
| `GET` | `/api/interview/:id` | Get interview session details | Yes |
| `POST` | `/api/interview/:id/answer` | Submit answer & get adaptive evaluation | Yes |
| `GET` | `/api/interview/:id/result` | Get final debrief & question evaluations | Yes |
| `GET` | `/api/dashboard` | Aggregated user metrics & charts | Yes |
| `GET` | `/api/roadmap/latest` | Get personalized career roadmap | Yes |
| `POST` | `/api/roadmap/generate` | Generate roadmap from gap & interview data | Yes |

---

## Troubleshooting

- **Server starts, but MongoDB says disconnected**:
  Ensure MongoDB service is running locally (`mongod` / MongoDB Compass) or check your Atlas network access whitelist. The server will not crash; it logs a helpful warning.
- **Gemini API Error / Quota**:
  Verify your `GEMINI_API_KEY` in `server/.env`. If you receive a rate-limit error, verify model quota for `gemini-3.6-flash`.
- **Upload File Error**:
  Ensure uploaded resume or job file is in `.pdf`, `.docx`, or `.txt` format and less than 10MB.
- **Port Conflict**:
  If port 5000 is occupied, set `PORT=5001` in `server/.env` and configure proxy in `client/vite.config.js`.

---

## License
MIT License. Built for academic, demonstration, and production coaching applications.
