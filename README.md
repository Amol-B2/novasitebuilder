<div align="center">
# 🚀 NovaSiteBuilder
 
### AI-Powered Website Builder Platform
 
**Create stunning, professional websites in minutes — powered by Google Gemini AI**
 
[![Live Demo](https://img.shields.io/badge/Live%20Demo-novasitebuilder.onrender.com-4F46E5?style=for-the-badge&logo=render)](https://novasitebuilder.onrender.com)
[![GitHub](https://img.shields.io/badge/GitHub-Amol--B2%2Fnovasitebuilder-181717?style=for-the-badge&logo=github)](https://github.com/Amol-B2/novasitebuilder)
 
![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-6DB33F?logo=springboot)
![Java](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?logo=docker)
 
</div>
---
 
## 📖 About
 
NovaSiteBuilder is a full-stack, AI-powered website builder that lets anyone create a professional website in minutes. Simply describe your business, and Google Gemini AI generates complete, structured website content — hero sections, about pages, services, testimonials, FAQs, and more. Then customize every section in a live editor and preview your site instantly.
 
---
 
## ✨ Features
 
- 🤖 **AI Content Generation** — Describe your business; Gemini writes your entire website
- 🖼️ **AI Image Generation** — Generate contextual images for any section
- ✏️ **Section Editor** — Edit every section live with instant preview
- 📁 **Project Dashboard** — Manage multiple website projects
- 👁️ **Live Preview** — See your complete website before publishing
- 🔐 **JWT Authentication** — Secure login with BCrypt password hashing
- 🐳 **Single Docker Deploy** — Frontend + backend in one container
---
 
## 🛠️ Tech Stack
 
| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | Spring Boot 3.2.5, Java 17, Spring Security, Spring Data JPA |
| Database | PostgreSQL 15 (HikariCP connection pool) |
| AI | Google Gemini (gemini-1.5-flash) |
| Auth | JWT (JJWT 0.12.3), BCrypt |
| DevOps | Docker (multi-stage), Render.com |
 
---
 
## 🚀 Quick Start
 
### Prerequisites
- Java 17+
- Node.js 18+
- Maven 3.9+
- PostgreSQL 14+
### 1. Clone the repository
```bash
git clone https://github.com/Amol-B2/novasitebuilder.git
cd novasitebuilder
```
 
### 2. Configure environment
Create a `.env` file or set these variables:
```env
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/novasitebuilder
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=your_password
APP_JWT_SECRET=your_super_secret_key_at_least_32_characters
GEMINI_API_KEY=your_gemini_api_key
```
 
### 3. Run the backend
```bash
./mvnw spring-boot:run
```
 
### 4. Run the frontend
```bash
cd frontend
npm install
npm run dev
```
 
Frontend runs on `http://localhost:5173` and proxies API calls to `http://localhost:8080`.
 
---
 
## 🐳 Docker
 
Build and run the full stack locally with Docker:
 
```bash
docker build -t novasitebuilder .
docker run -p 8080:8080 --env-file .env novasitebuilder
```
 
Visit `http://localhost:8080`
 
---
 
## ☁️ Deploy to Render
 
1. **Create a PostgreSQL database** on [Render](https://render.com)
2. **Create a Web Service** from this repo — select **Docker** runtime
3. **Set environment variables:**
| Variable | Description |
|----------|-------------|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://<host>/<dbname>` |
| `SPRING_DATASOURCE_USERNAME` | DB username |
| `SPRING_DATASOURCE_PASSWORD` | DB password |
| `APP_JWT_SECRET` | Random 32+ character string |
| `GEMINI_API_KEY` | From [Google AI Studio](https://aistudio.google.com) |
| `GEMINI_TEXT_MODEL` | Optional, default: `gemini-1.5-flash` |
| `GEMINI_IMAGE_MODEL` | Optional, default: `gemini-1.5-flash` |
 
4. **Deploy** — Render builds the image and serves everything on one URL
---
 
## 📁 Project Structure
 
```
novasitebuilder/
├── Dockerfile                  # Multi-stage build (Node → Maven → JRE)
├── render.yaml                 # Render deployment config
├── pom.xml                     # Maven dependencies
├── frontend/                   # React + TypeScript app
│   ├── src/
│   │   ├── pages/              # LandingPage, AuthPage, Dashboard, Editor, Preview
│   │   ├── components/         # SectionRenderer + all section components
│   │   ├── contexts/           # Auth context & hooks
│   │   └── lib/                # API client, types
│   └── vite.config.ts
└── src/main/java/.../
    ├── controller/             # REST endpoints
    ├── service/                # Business logic + Gemini integration
    ├── repository/             # JPA repositories
    ├── model/                  # User, Project, ProjectSection, GeneratedImage
    ├── dto/                    # Request/Response objects
    ├── security/               # JWT filter & utilities
    └── config/                 # Spring Security config
```
 
---
 
## 🔌 API Overview
 
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/projects` | Yes | List user's projects |
| POST | `/api/projects` | Yes | Create project |
| GET | `/api/projects/{id}` | Yes | Get project with sections |
| POST | `/api/projects/generate` | Yes | AI-generate website content |
| PUT | `/api/projects/{id}/sections/{sId}` | Yes | Update a section |
| PUT | `/api/projects/{id}/theme` | Yes | Update theme |
| POST | `/api/images/generate` | Yes | AI-generate an image |
| GET | `/api/health` | No | Health check |
 
---
 
## 📜 Scripts
 
```bash
# Frontend
npm run dev        # Start dev server
npm run build      # Production build
npm run lint       # ESLint
npm run typecheck  # TypeScript check
npm run preview    # Preview production build
 
# Backend
./mvnw spring-boot:run          # Run locally
./mvnw clean package -DskipTests  # Build JAR
```
 
---
 
## 🤝 Contributing
 
1. Fork the repository
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push: `git push origin feature/your-feature`
5. Open a Pull Request
---

<div align="center">
Built with ❤️ using React, Spring Boot, and Google Gemini AI
</div>
