# 🚀 OpenIT Suite

**OpenIT Suite** is an open-source, full-stack, enterprise-grade IT Asset & Infrastructure Management platform designed for modern tech organizations and IT operations teams.

---

## ✨ Features

- 💻 **Hardware & Device Asset Tracking**: Real-time inventory of laptops, desktops, mobile devices, servers, and accessories with detailed status histories.
- 👥 **Employee & Department Directory**: Track asset assignments, active surrender requests, and department hierarchies.
- 📝 **E-Signatures & Digital Clearances**: Generate legally binding PDF surrender forms and hardware clearance agreements with embedded digital signatures.
- 🤖 **Conversational AI Assistant**: Query database inventory, execute IT workflows, and run natural language SQL diagnostic queries with Google Gemini & Ollama Qwen models.
- 🔐 **Enterprise Security**: Multi-tenant authorization, TOTP Two-Factor Authentication (2FA), Session Limiting, and JWT access tokens.
- 📊 **Analytics & Reports**: Export asset datasets, audit trails, and inventory metrics in XLSX and CSV formats.

---

## 🛠️ Tech Stack

### **Frontend** (`/frontend`)
- **Framework**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS, Framer Motion, Lucide Icons, Shadcn UI
- **State & Data Fetching**: TanStack React Query, Axios, Next-Auth

### **Backend** (`/backend`)
- **Framework**: Hono, TypeScript, Node.js
- **Database & ORM**: PostgreSQL, Prisma ORM
- **Cache & Rate Limiting**: Redis, `hono-rate-limiter`
- **PDF & E-Signature**: jsPDF, Supabase Storage

---

## ⚡ Quickstart & Local Setup

### **Prerequisites**
- [Node.js](https://nodejs.org/) v18+ 
- [pnpm](https://pnpm.io/) or [npm](https://www.npmjs.com/)
- [Docker](https://www.docker.com/) & Docker Compose (Optional for full stack)

### **Option 1: Quickstart with Docker Compose**

Run the entire OpenIT Suite stack (Postgres, Redis, API Backend, Next.js Frontend) with a single command:

```bash
docker-compose up --build
```

- **Frontend**: `http://localhost:3001`
- **API Backend**: `http://localhost:3000`

---

### **Option 2: Manual Local Setup**

#### **1. Install Monorepo Dependencies**
```bash
pnpm install
```

#### **2. Environment Configuration**
Configure `.env` files in both `frontend/` and `backend/`:

**Backend Environment (`/backend/.env`)**:
```env
PORT=3000
DATABASE_URL="postgresql://postgres:password@localhost:5432/openit_db?schema=public"
JWT_SECRET="your-jwt-secret-key"
REDIS_URL="redis://localhost:6379"
GEMINI_API_KEY="your-gemini-api-key"
```

#### **3. Database Setup**
```bash
cd backend
pnpm exec prisma migrate dev
```

#### **4. Run Development Server**
From the root workspace directory:
```bash
pnpm dev
```

---

## 📂 Repository Structure

```
openit-suite/
├── frontend/                # Next.js App Router Web Application
│   ├── app/                 # Pages, Layouts, and API Routes
│   ├── components/          # UI Components & Navigation Sidebar
│   └── hooks/               # Custom React Hooks & Title Manager
├── backend/                 # Hono API Backend
│   ├── prisma/              # Schema & Migrations
│   └── src/                 # Services, Controllers, and Middleware
├── docker-compose.yml       # Stack Orchestration Configuration
├── pnpm-workspace.yaml      # Monorepo Workspace Configuration
└── README.md                # Platform Documentation
```

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.

Developed with ❤️ by [James Casipong](https://github.com/jamescasipong).
