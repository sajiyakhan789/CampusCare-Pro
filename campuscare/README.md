# CampusCare Pro — Smart University Support, Bulletin & Community Hub

CampusCare Pro is a unified campus operating platform that bridges students, faculty, and administrative staff into a single, cohesive ecosystem.

## 🌟 Key Features

### 1. 🎫 Intelligent Support Desk & Incident Resolution
- **Multi-Category Issue Reporting**: IT & Wi-Fi, Hostel & Living, Classroom & Labs, Electrical & Power, Water & Plumbing, Cleanliness & Sanitation, Campus Security, Cafeteria & Mess, Library, and Medical.
- **Urgent Priority Escalation**: Dynamic badge styling with pulse animations for emergency requests.
- **Campus Location Intelligence**: Preset campus landmarks (Hostel blocks, lecture halls, central library, labs).
- **Interactive Ticket Activity Drawer**: Live multi-party conversation and updates thread on each ticket (students and technicians can exchange notes).
- **Staff Assignment & Resolution Notes**: Admin mode allows assigning specialized technicians (Network Engineer, Plumber, AV Tech) and recording resolution notes.
- **Status Stepper Workflow**: `Submitted` ➔ `In Progress` ➔ `Resolved` ➔ `Closed`.
- **Data Export**: One-click formatted CSV download of all filtered tickets.

### 2. 📌 Official Campus Bulletin & Events Board
- **Authoritative Circulars & Events**: Post university circulars, hackathon registrations, placement schedules, exam timetables, and maintenance shutdowns.
- **Pinned Announcements**: Admins can pin high-priority advisories to the top of the campus board with golden ribbon badges.
- **Event Scheduling & Venues**: Prominent date, time countdowns, and campus location badges.
- **Interactive RSVP / "I'm Interested"**: Students can register interest with real-time reaction counters.
- **Admin Moderation**: Easily pin, unpin, or remove circulars.

### 3. 💬 Realtime Campus Community Hub
- **Dedicated Channels**:
  - `#general-hub`: Campus news, club orientations, and general student banter.
  - `#lost-and-found`: Misplaced campus IDs, keys, calculators, water bottles, and electronics.
  - `#tech-and-coding`: Hackathon team discovery, project collabs, ACM/GDSC events, and coding doubts.
  - `#hostel-and-mess`: Hostel room life, laundry machine alerts, and mess reviews.
  - `#academic-circle`: Handwritten notes, syllabus circulars, and study groups.
- **Live WebSocket Streaming**: Instant message delivery with automatic reconnection and HTTP polling fallback.
- **Custom Student Handles**: Customize your display name and academic department (e.g. `CSE '26`).
- **Interactive Reactions**: Emoji reactions (`❤️`, `🔥`, `💡`) with live counter updates.
- **Role Badges**: Distinct visual badges for `Student`, `Staff`, `Faculty`, `Club Lead`, and `Admin`.

### 4. 🚨 24/7 Campus Emergency SOS Directory
- Rapid response contacts: Campus Ambulance & Medical Unit, Chief Security Control Room, IT Helpdesk, Dean Student Welfare, Hostel Chief Warden, and Confidential Anti-Ragging/Mental Health Counseling.
- Instant one-click phone copy and direct call links.

### 5. 🎨 World-Class UI/UX Design
- Modern Glassmorphism aesthetic with responsive layouts.
- **Dark Mode & Light Mode**: Persistent theme toggle with high-contrast color accents.
- **Role Switcher**: One-click toggle between **Student Mode** and **Staff/Admin Mode** to experience the platform from both perspectives.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Lucide Icons, Custom CSS3 Design System with CSS Variables & Glassmorphism.
- **Backend**: Python 3.11+, FastAPI, SQLAlchemy 2.0 (ORM), Pydantic v2, WebSockets.
- **Database**: SQLite (zero-setup local default) with automatic migration & seeding; PostgreSQL supported via Docker.
- **Testing**: Pytest with automated test coverage across all endpoints.

---

## 🚀 Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+

### 1. Start the FastAPI Backend
```bash
cd backend
# Activate virtual environment
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
# source venv/bin/activate

# Install dependencies (already pre-configured in project)
pip install -r requirements.txt

# Start backend server
uvicorn app.main:app --reload --port 8000
```
- API Base URL: `http://127.0.0.1:8000`
- Interactive Swagger API Docs: `http://127.0.0.1:8000/docs`

### 2. Start the React Frontend
In a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL (typically `http://localhost:5173`).

---

## 🧪 Running Automated Tests
```bash
cd backend
.\venv\Scripts\python -m pytest
```
All test suites verify:
- Health check endpoints
- Ticket submission, retrieval, and status patch
- Discussion comments flow
- Bulletin notice creation, interest counter, and pin toggle
- Real-time community messages and likes
- 404 error handling
