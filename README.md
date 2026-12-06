# AI Career Copilot & Skill Development Platform

> A portfolio-ready, full-stack AI-assisted career guidance system for technology students.

---

## 📌 Problem Statement

Final-year technology students often struggle with three fundamental challenges:

1. **What career path should I pursue?** — Too many options, no personalised signal
2. **What skills am I missing?** — No structured way to compare their current profile to a target career
3. **How should I prepare?** — Generic advice that is not connected to their actual skill profile

Existing solutions are either too generic (YouTube videos, blog posts) or too expensive (premium career platforms). There is no accessible, structured tool that connects a student's actual academic and skill profile to personalised, AI-assisted career guidance.

---

## 💡 Solution

The **AI Career Copilot** is a full-stack web application that:

- Maintains a **curated reference knowledge base** of technology career paths, required skills, and learning resources
- Builds a **detailed student profile** including education, skills, certifications, and projects
- Uses **Google Gemini AI** to generate personalised career guidance, learning plans, project ideas, and interview coaching feedback
- Provides a **structured skill gap analysis** between the student's current skills and their target career
- Guides structured **interview practice** with AI feedback (no pass/fail verdicts — coaching only)
- Maintains an **expert review** channel for human mentors to provide feedback

> **Important Disclaimer:** This system helps students explore career paths and identify development areas based on curated knowledge. It does NOT determine employability, predict hiring outcomes, or guarantee any career outcome.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| **Student Profile** | Complete profile: education, skills, certifications, projects, career goals |
| **Career Assessment** | 5-dimension skill assessment (Technical, Problem Solving, Communication, etc.) |
| **Career Exploration** | Browse technology career paths with required skills, salary range, and role descriptions |
| **Career Recommendations** | Personalised career matches based on student skills and interests |
| **Skill Gap Analysis** | Compare student skills vs. career requirements — grouped by present/absent/partial |
| **AI Career Guidance** | Gemini-powered structured guidance: strengths, development areas, learning steps, project ideas |
| **AI Career Chat** | Conversational AI assistant with student context awareness |
| **Learning Roadmap** | Phased learning plan for the target career |
| **Learning Resources** | Curated resources filtered by career and skill |
| **Projects** | Student project portfolio + AI-suggested project ideas |
| **Interview Preparation** | Static Q&A reference guide + AI-powered answer feedback (coaching mode) |
| **Progress Tracking** | Visual overview of skill development and assessment progress |
| **Expert Review** | Admin/mentor-posted feedback on student profiles |
| **Resume Analyzer** | Resume review tool for improvement suggestions |

---

## 🤖 AI Architecture

```
Student Request
    ↓
Frontend (React) — no AI keys, no secrets
    ↓  POST /api/ai/career-guidance
    ↓  POST /api/ai/chat
    ↓  POST /api/ai/interview-practice
    ↓
Spring Boot Backend (Port 8081)
    ↓
AiCareerService
    ├── AiContextService  ← Builds rich student context from PostgreSQL
    │       ├── Student profile, skills, assessment scores
    │       ├── Target career + skill gap data
    │       └── StudentCareerContext (structured object)
    ├── GeminiLlmProvider  ← Raw HTTP to Google Gemini API
    │       ├── Model: gemini-2.5-flash (configurable)
    │       ├── API key: GEMINI_API_KEY env var (never in frontend)
    │       └── generateJsonResponse(systemPrompt, userMessage)
    └── ContextualFallbackLlmProvider  ← Deterministic fallback (no API key needed)
```

### AI Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/ai/chat` | POST | Conversational AI with student context |
| `/api/ai/suggestions` | GET | Default suggestion chips |
| `/api/ai/career-guidance` | POST | Structured guidance report (JSON) |
| `/api/ai/interview-practice` | POST | AI interview answer feedback |

### AI Output Format (Career Guidance)

```json
{
  "careerOverview": "...",
  "profileStrengths": ["...", "..."],
  "areasToExplore": ["...", "..."],
  "suggestedLearningSequence": ["...", "..."],
  "practicalProjectIdeas": ["...", "..."],
  "interviewPreparationTips": ["...", "..."],
  "followUpQuestions": ["...", "..."],
  "disclaimer": "..."
}
```

### AI Safety Rules

- ❌ Never says "85% job-ready", "you will get this job", "you are employable"
- ❌ Interview practice never says "passed", "failed", "hired", "rejected"
- ✅ Always uses "career paths to explore", "skills associated with this career", "suggested next steps"
- ✅ Every AI response includes an explicit disclaimer about limitations
- ✅ Graceful fallback if Gemini API is unavailable

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (React + Vite)            │
│  Port: 5175  |  No secrets  |  JWT in localStorage   │
│                                                     │
│  Dashboard.jsx (main shell + sidebar router)        │
│  ├── Profile, Assessment, Careers, Recommendations  │
│  ├── Skill Gap, Resources, Roadmap, Progress        │
│  ├── AI Career Guidance (structured report)         │
│  ├── AI Career Chat (floating widget)               │
│  ├── Projects (portfolio + AI suggestions)          │
│  ├── Interview Preparation (static + AI practice)   │
│  ├── Expert Review (mentor feedback)                │
│  └── Resume Analyzer, Settings                      │
└────────────────────┬────────────────────────────────┘
                     │ HTTP + JWT Bearer
┌────────────────────▼────────────────────────────────┐
│            Backend (Spring Boot 4.1.0 / Java 21)    │
│  Port: 8081  |  JWT + BCrypt  |  Spring Security    │
│                                                     │
│  20 Controllers  |  15 Services  |  15 Entities     │
│  AI Pipeline: AiCareerService → Gemini API          │
└────────────────────┬────────────────────────────────┘
                     │ JPA/Hibernate
┌────────────────────▼────────────────────────────────┐
│              PostgreSQL                              │
│  Database: smart_career_guidance                     │
│  Key tables: students, careers, skills,             │
│  student_skills, career_skills, assessments,        │
│  learning_resources, student_projects,              │
│  expert_reviews, announcements                      │
└─────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, JavaScript/JSX, CSS |
| Backend | Java 21, Spring Boot 4.1.0 |
| Database | PostgreSQL |
| ORM | Spring Data JPA / Hibernate |
| Security | Spring Security, JWT (JJWT 0.12.6), BCrypt |
| AI | Google Gemini API (gemini-2.5-flash), raw HTTP client |
| File Storage | Local filesystem (uploads/) |
| Build | Maven, Node.js + npm |

---

## 🗄️ Database Design (Key Tables)

| Table | Purpose |
|---|---|
| `students` | Student accounts with 30+ profile fields |
| `careers` | Technology career paths (name, description, sector, salary, roles) |
| `skills` | Skill master list |
| `career_skills` | Career ↔ Skill relationships with importance level |
| `student_skills` | Student ↔ Skill with proficiency rating |
| `assessments` | 5-dimension assessment scores per student |
| `learning_resources` | Curated learning resources linked to careers/skills |
| `student_projects` | Student project portfolio with file attachments |
| `student_certifications` | Student certifications |
| `expert_reviews` | Admin/mentor feedback on student profiles |
| `announcements` | Platform announcements |

---

## 🔐 Security Design

- **JWT Authentication:** All protected routes require `Authorization: Bearer <token>`
- **BCrypt Password Hashing:** Passwords never stored in plaintext
- **Role-Based Access:** `ROLE_STUDENT` and `ROLE_ADMIN` enforced at controller level
- **API Key Security:** Gemini API key stored only in backend environment variable, never exposed to browser
- **CORS Configuration:** Explicit origin allowlist configured
- **File Upload Validation:** File type and size limits enforced server-side

---

## ⚡ Setup Instructions

### Prerequisites
- Java 21+
- Node.js 18+
- PostgreSQL 14+
- Maven 3.9+

### 1. Database Setup

```sql
CREATE DATABASE smart_career_guidance;
```

### 2. Backend Configuration

Create `backend/application-local.properties` or set environment variables:

```properties
# Database
spring.datasource.url=jdbc:postgresql://localhost:5432/smart_career_guidance
spring.datasource.username=postgres
spring.datasource.password=your_password

# AI (optional — fallback works without it)
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Start Backend

```bash
cd backend
./mvnw spring-boot:run
# Runs on http://localhost:8081
```

### 4. Start Frontend

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5175
```

### 5. Environment Variables Reference

| Variable | Required | Default | Description |
|---|---|---|---|
| `GEMINI_API_KEY` | No | None | Google Gemini API key (contextual fallback works without it) |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Gemini model name |
| `DATABASE_URL` / `spring.datasource.url` | Yes | `jdbc:postgresql://localhost:5432/smart_career_guidance` | PostgreSQL database JDBC connection URL |
| `DB_USERNAME` / `spring.datasource.username` | Yes | `postgres` | Database username |
| `DB_PASSWORD` / `spring.datasource.password` | Yes | `1234` | Database password |
| `MAIL_HOST` | No | `smtp.gmail.com` | SMTP mail server host |
| `MAIL_PORT` | No | `587` | SMTP mail server port (587 for STARTTLS, 465 for SSL) |
| `MAIL_USERNAME` | No | None | SMTP username / sender email address (e.g., your Gmail address) |
| `MAIL_PASSWORD` | No | None | SMTP password (for Gmail, generate a 16-character **App Password**) |
| `MAIL_FROM` | No | `noreply@smartcareer.org` | 'From' display email address |
| `FRONTEND_BASE_URL` | No | `http://localhost:5174` | Frontend URL for email verification and password reset links |

#### 📧 Gmail SMTP Setup Guide
1. Enable **2-Step Verification** on your Google Account: [myaccount.google.com/security](https://myaccount.google.com/security)
2. Go to **App Passwords**: [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Create a new App Password (select App: *Mail*, Device: *Other*).
4. Copy the generated 16-character password into `backend/application-local.properties` (which is gitignored) or set environment variables `MAIL_USERNAME` and `MAIL_PASSWORD`.

---

## 📁 Project Structure

```
Smart-Career-Guidance-System - Copy/
├── backend/
│   ├── src/main/java/com/smartcareer/backend/
│   │   ├── controller/     # 21 REST controllers
│   │   ├── service/
│   │   │   ├── ai/         # AiCareerService, GeminiLlmProvider, AiContextService
│   │   │   ├── impl/
│   │   │   └── resume/
│   │   ├── entity/         # 16 JPA entities
│   │   ├── repository/     # 15 Spring Data repositories
│   │   ├── dto/            # Data Transfer Objects
│   │   ├── security/       # JWT + Spring Security config
│   │   └── config/         # CORS, app config
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/     # 14 React components
│   │   ├── pages/          # Auth pages
│   │   ├── Dashboard.jsx   # Main student shell
│   │   ├── config.js       # API base URL resolver
│   │   └── i18n.js         # Internationalisation
│   └── vite.config.js
└── README.md
```

---

## 🔮 Future Scope

- **Peer Comparison:** Anonymous skill benchmarking within cohorts
- **Industry Partner Integration:** Real job posting data for contextual skills
- **Video Interview Practice:** Record and replay mock interview sessions
- **Mentor Marketplace:** Students connect with verified industry mentors
- **GitHub Integration:** Auto-import and analyse public repositories
- **Multi-language Support:** Expand to Hindi and regional languages

---

## ⚠️ Important Disclaimer

> This platform is a **career exploration and skill development tool**. It is NOT a hiring platform, recruitment tool, or employability predictor.
>
> - Career/skill data is a **curated reference knowledge base**, not a complete representation of the IT industry.
> - AI guidance is **generated for educational and exploratory purposes only**.
> - The system does NOT assess, predict, or guarantee employability, job-readiness, or career outcomes.
> - All AI suggestions should be treated as starting points for your own research and planning.

---

*Built with ❤️ using Spring Boot + React + Google Gemini AI*