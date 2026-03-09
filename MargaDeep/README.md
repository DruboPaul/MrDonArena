# 🚀 MargaDeep (Drubo Aditya) - Intelligent Career Management System

**MargaDeep** is a high-performance, full-stack career management platform designed for serious job seekers, researchers, and PhD candidates. It combines a robust **FastAPI** backend with a sleek, responsive **Next.js 14** frontend to provide a unified workspace for managing the entire career lifecycle—from university applications to high-stakes job hunts and project tracking.

---

## 🛠️ Developer Tech Stack

This project is built using a modern, scalable architecture designed for high performance and type safety.

### **Backend (Core Engine)**
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) - High-performance Python web framework for building APIs.
- **ORM & Data Modeling**: [SQLModel](https://sqlmodel.tiangolo.com/) - A unique combination of SQLAlchemy and Pydantic, ensuring consistent data models from DB to API.
- **Database**: SQLite (Default) / PostgreSQL (Production). Uses asynchronous session management.
- **Authentication**: JWT-based security with OAuth2 password bearer flow.
- **Background Tasks**: Python `asyncio` for non-blocking operations like scheduled reminders and notification dispatching.

### **Frontend (User Interface)**
- **Framework**: [Next.js 14](https://nextjs.org/) - Utilizing the **App Router** for optimized routing and Server Components.
- **Language**: TypeScript for end-to-end type safety.
- **Styling**: Vanilla CSS combined with **Tailwind CSS** for rapid and consistent UI development.
- **Icons**: [Lucide React](https://lucide.dev/) - A beautiful, consistent icon set.
- **State & Data**: React Hooks for local state and **Axios** for clean API interactions.
- **Auth Management**: `js-cookie` for secure client-side session handling.

---

## ✨ Key Modules & Features

### 1. **Academic Applications Suite** (Enhanced)
A specialized board for managing doctoral and master's applications. 
- **Professor Management**: Track supervisor contacts, research interests, and correspondence.
- **Document Checklist**: Custom checklists for SOPs, LORs, and transcripts.
- **Drafting Hub**: Dedicated fields for Statement of Purpose (SOP), Cover Letter, and Letter of Recommendation (LOR) drafts.
- **Smart Reminders**: Automated reminders for application deadlines with a focus on critical windows (last 3 days).

### 2. **Job Explorer & Tracker**
Divided into **Government** and **Private Sector** tracks, allowing for distinct workflows.
- **HR Manager**: Store recruiter details and direct contacts.
- **Status Lifecycle**: Track applications from "Interested" to "Offer Received".

### 3. **Smart Analytics**
Visualizes your application funnel and success rates using an integrated analytics dashboard, helping you identify which strategies are working.

### 4. **Professional Settings UI** (New)
A comprehensive, international-standard settings interface.
- **Two-Column Layout**: Efficient side-navigation for quick access to all configuration areas.
- **Notification Channels**: Polished setup for Email, WhatsApp, and Telegram alerts.
- **Template Preview**: Live-rendering preview for automated message templates.
- **Custom Reminders**: High-precision scheduling for personal task alerts.

### 5. **Knowledge Bucket (Link Saver)**
A centralized "research hub" where you can save critical links, papers, and references found during your career search.

---

## 📂 Project Architecture

```bash
MargaDeep/
├── backend/                 # Python FastAPI Application
│   ├── app/
│   │   ├── api/             # API Router & Versioning
│   │   ├── core/            # Security (JWT), Config, & Middleware
│   │   ├── db/              # Session Management & Migrations
│   │   ├── models/          # SQLModel Definitions (The source of truth)
│   │   ├── services/        # Business Logic & Notification Schedulers
│   │   └── main.py          # FastAPI Entry Point
│   └── requirements.txt     # Backend Dependencies
│
├── frontend/                # Next.js Application
│   ├── src/
│   │   ├── app/             # App Router Pages (Admin & Dashboard)
│   │   ├── components/      # Modular UI Components (The "Boards")
│   │   ├── services/        # Frontend API Clients (Maps to Backend Routes)
│   │   ├── types/           # Global TypeScript Interfaces
│   │   └── lib/             # Shared Utilities (API Instance, Helpers)
│   └── package.json         # Frontend Dependencies
```

---

## 🚀 Local Installation Guide

### **1. Backend Setup**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
*Access API Docs:* `http://localhost:8000/docs`

### **2. Frontend Setup**
```bash
cd frontend
npm install
npm run dev
```
*App running at:* `http://localhost:3000`

---

## 🛡️ Admin & Security
MargaDeep includes a tiered subscription and admin system.
- **Default Superuser**: `admin@example.com` / `admin123`
- **Admin Panel**: Manage user levels, plan limits, and global system settings.

---
**Developed by Drubo Paul**
