# 🚀 MargaDeep - Intelligent Career Management System

**MargaDeep** is a comprehensive, full-stack web application designed to help users track and manage their career progression. It supports tracking functionality for **PhD Applications**, **Government Jobs**, and **Private Sector Jobs**, featuring a dynamic **Subscription System** and **Admin Control Panel**.

---

## 🛠️ Tech Stack

### **Backend (API)**
*   **Framework:** [FastAPI](https://fastapi.tiangolo.com/) (Python 3.10+)
*   **Database:** SQLite (Dev) / PostgreSQL (Prod ready)
*   **ORM:** [SQLModel](https://sqlmodel.tiangolo.com/) (Pydantic + SQLAlchemy)
*   **Authentication:** JWT (JSON Web Tokens) + OAuth2
*   **Tasks:** Asyncio for background tasks (Email/Telegram schedulers)

### **Frontend (UI)**
*   **Framework:** [Next.js 14](https://nextjs.org/) (App Router, TypeScript)
*   **Styling:** Tailwind CSS + Lucide React Icons
*   **State Management:** React Hooks (`useState`, `useEffect`)
*   **HTTP Client:** Axios

---

## ✨ Key Features

### 1. **Multi-Track Career Management**
*   **PhD Tracker:** Track professors, universities, funding status, and deadlines.
*   **Job Tracker:** Separate workflows for Govt (BCS/Bank) and Private (Software/MNC) jobs.
*   **Analytics Dashboard:** Visual charts for application progress and success rates.

### 2. **Dynamic Subscription System (Monetization)** 💰
*   **Tiered Access:** Free, Pro, and Elite tiers.
*   **Limit Enforcement:**
    *   **Max Applications:** Limits enforced at API level (e.g., Free users max 5 apps).
    *   **Feature Gating:** Telegram alerts and AI insights locked behind Pro/Elite.
*   **Admin Control:** Admins can dynamically change plan limits and features via the UI without code deployment.

### 3. **Notification System** 🔔
*   **Telegram Alerts:** User-managed Telegram bots. Users input their own Token/ChatID to receive private alerts.
*   **Email Reminders:** Background scheduler for upcoming deadlines (Mocked).

### 4. **Admin Dashboard** 🛡️
*   **User Management:** View user stats (Navigators, Pro Cadets, Pilots).
*   **Plan Management:** Edit subscription pricing, limits, and toggle features (Telegram/AI) in real-time.

---

## 📂 Project Structure

```bash
MargaDeep/
├── backend/                 # FastAPI Application
│   ├── app/
│   │   ├── api/             # API Routes (Endpoints)
│   │   ├── core/            # Config & Security
│   │   ├── db/              # Database Session & Init
│   │   ├── models/          # SQLModel Database Tables
│   │   ├── services/        # Background Logic (Telegram, Email)
│   │   └── main.py          # Entry Point
│   ├── career_tracker.db    # SQLite Database
│   └── requirements.txt     # Python Dependencies
│
├── frontend/                # Next.js Application
│   ├── src/
│   │   ├── app/             # App Router Pages
│   │   │   ├── admin/       # Admin Dashboard
│   │   │   ├── dashboard/   # User Dashboard
│   │   │   ├── settings/    # User Settings
│   │   │   └── ...
│   │   ├── components/      # Reusable UI Components
│   │   └── lib/             # Utilities (API Client)
│   └── package.json         # Node.js Dependencies
```

---

## 🚀 Setup & Installation

### **Prerequisites**
*   Python 3.10+
*   Node.js 18+
*   Git

### **1. Backend Setup**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Run the Server
uvicorn app.main:app --reload --port 8000
```
*Docs available at:* `http://localhost:8000/docs`

### **2. Frontend Setup**
```bash
cd frontend
npm install

# Run the Development Server
npm run dev
```
*App running at:* `http://localhost:3000`

### **3. First Login (Superuser)**
*   **Email:** `admin@example.com`
*   **Password:** `drubothedon@18208012@`
*   *(This user has access to the `/admin` panel)*

---

## 🔐 Environment Variables

Create a `.env` file in the `backend/` directory:

```env
PROJECT_NAME="CareerNav API"
API_V1_STR="/api/v1"
SECRET_KEY="your-super-secret-key-change-this"
ACCESS_TOKEN_EXPIRE_MINUTES=43200
DATABASE_URL="sqlite:///./career_tracker.db"
FIRST_SUPERUSER="admin@example.com"
FIRST_SUPERUSER_PASSWORD="drubothedon@18208012@"
```

---

## 🤝 Contributing
1.  Fork the repository.
2.  Create a feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes.
4.  Push to the branch.
5.  Open a Pull Request.

---
**Developed by Drubo Paul**
