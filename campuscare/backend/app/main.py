import json
from contextlib import asynccontextmanager
from typing import List
from fastapi import Depends, FastAPI, HTTPException, Query, WebSocket, WebSocketDisconnect, status
from fastapi.responses import HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session, selectinload

from .database import Base, engine, get_db, init_db
from .models import BulletinPost, CommunityMessage, SupportRequest, TicketComment
from .schemas import (
    BulletinCreate,
    BulletinRead,
    CommentCreate,
    CommentRead,
    DashboardStats,
    MessageCreate,
    MessageRead,
    RequestCreate,
    RequestDetailRead,
    RequestRead,
    RequestUpdate,
)
from .seed import HELPLINE_DATA

# Ensure tables and initial seed exist on import
try:
    init_db()
except Exception as e:
    print(f"Database init warning: {e}")

# WebSocket Connection Manager for real-time community chat
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        payload = json.dumps(message)
        dead_connections = []
        for connection in self.active_connections:
            try:
                await connection.send_text(payload)
            except Exception:
                dead_connections.append(connection)
        for dead in dead_connections:
            self.disconnect(dead)

ws_manager = ConnectionManager()

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield

app = FastAPI(
    title="CampusCare Hub API",
    version="2.0.0",
    description="Comprehensive Campus Support, Bulletin Board & Realtime Community API",
    lifespan=lifespan,
    docs_url="/docs",
    openapi_url="/openapi.json"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------- ROOT & HEALTH -----------------
@app.get("/", response_class=HTMLResponse)
def root():
    return """
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>CampusCare Pro API — Server Running</title>
      <style>
        body { font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 40px 20px; display: flex; justify-content: center; align-items: center; min-height: 100vh; box-sizing: border-box; }
        .card { background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 36px 40px; max-width: 620px; width: 100%; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.4); }
        .badge { display: inline-flex; align-items: center; gap: 6px; background: rgba(16, 185, 129, 0.2); color: #10b981; border: 1px solid #059669; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 700; margin-bottom: 16px; }
        .dot { width: 8px; height: 8px; border-radius: 50%; background: #10b981; box-shadow: 0 0 10px #10b981; }
        h1 { margin: 0 0 8px; font-size: 26px; font-weight: 800; color: #ffffff; }
        p { color: #94a3b8; font-size: 14px; line-height: 1.6; margin: 0 0 24px; }
        .btn-group { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 24px; }
        .btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; border-radius: 8px; font-weight: 700; font-size: 13px; text-decoration: none; transition: 0.2s; }
        .btn-primary { background: #4f46e5; color: #ffffff; }
        .btn-primary:hover { background: #4338ca; }
        .btn-secondary { background: #334155; color: #f8fafc; }
        .btn-secondary:hover { background: #475569; }
        .endpoints { border-top: 1px solid #334155; padding-top: 20px; }
        .endpoints h3 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b; margin: 0 0 12px; }
        .endpoints ul { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .endpoints a { color: #818cf8; text-decoration: none; font-size: 13px; font-family: monospace; background: #0f172a; padding: 6px 10px; border-radius: 6px; border: 1px solid #1e293b; display: block; }
        .endpoints a:hover { border-color: #4f46e5; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="badge"><span class="dot"></span> FASTAPI BACKEND LIVE</div>
        <h1>CampusCare Pro API v2.0</h1>
        <p>The backend service is running normally and connected to the SQLite database. You can interact with endpoints via Swagger UI or launch the React frontend.</p>
        <div class="btn-group">
          <a href="/docs" class="btn btn-primary">📖 Open Swagger API Docs</a>
          <a href="http://localhost:5173" class="btn btn-secondary">💻 Open React Frontend (5173)</a>
        </div>
        <div class="endpoints">
          <h3>Quick API Endpoints</h3>
          <ul>
            <li><a href="/api/health">GET /api/health</a></li>
            <li><a href="/api/dashboard">GET /api/dashboard</a></li>
            <li><a href="/api/requests">GET /api/requests</a></li>
            <li><a href="/api/bulletin">GET /api/bulletin</a></li>
            <li><a href="/api/community/messages">GET /api/community/messages</a></li>
            <li><a href="/api/helplines">GET /api/helplines</a></li>
          </ul>
        </div>
      </div>
    </body>
    </html>
    """

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "CampusCare Pro API", "version": "2.0.0"}

@app.get("/api/dashboard", response_model=DashboardStats)
def dashboard(db: Session = Depends(get_db)):
    total = db.scalar(select(func.count()).select_from(SupportRequest)) or 0
    submitted = db.scalar(select(func.count()).select_from(SupportRequest).where(SupportRequest.status == "Submitted")) or 0
    in_progress = db.scalar(select(func.count()).select_from(SupportRequest).where(SupportRequest.status == "In Progress")) or 0
    resolved = db.scalar(select(func.count()).select_from(SupportRequest).where(SupportRequest.status.in_(["Resolved", "Closed"]))) or 0
    urgent = db.scalar(select(func.count()).select_from(SupportRequest).where(SupportRequest.priority == "Urgent", SupportRequest.status != "Closed")) or 0
    total_announcements = db.scalar(select(func.count()).select_from(BulletinPost)) or 0
    total_messages = db.scalar(select(func.count()).select_from(CommunityMessage)) or 0

    return DashboardStats(
        total=total,
        submitted=submitted,
        in_progress=in_progress,
        resolved=resolved,
        urgent=urgent,
        total_announcements=total_announcements,
        total_messages=total_messages,
    )

@app.get("/api/helplines")
def get_helplines():
    return HELPLINE_DATA

# ----------------- SUPPORT REQUESTS -----------------
@app.post("/api/requests", response_model=RequestRead, status_code=status.HTTP_201_CREATED)
def create_request(payload: RequestCreate, db: Session = Depends(get_db)):
    item = SupportRequest(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@app.get("/api/requests", response_model=list[RequestRead])
def list_requests(
    search: str | None = Query(default=None, max_length=120),
    category: str | None = None,
    request_status: str | None = Query(default=None, alias="status"),
    priority: str | None = None,
    db: Session = Depends(get_db),
):
    query = select(SupportRequest)
    if search:
        term = f"%{search.strip()}%"
        query = query.where(
            (SupportRequest.title.ilike(term))
            | (SupportRequest.description.ilike(term))
            | (SupportRequest.location.ilike(term))
            | (SupportRequest.reporter_name.ilike(term))
        )
    if category and category != "All":
        query = query.where(SupportRequest.category == category)
    if request_status and request_status != "All":
        query = query.where(SupportRequest.status == request_status)
    if priority and priority != "All":
        query = query.where(SupportRequest.priority == priority)

    return list(db.scalars(query.order_by(desc(SupportRequest.created_at))).all())

@app.get("/api/requests/{request_id}", response_model=RequestDetailRead)
def get_request(request_id: int, db: Session = Depends(get_db)):
    query = (
        select(SupportRequest)
        .options(selectinload(SupportRequest.comments))
        .where(SupportRequest.id == request_id)
    )
    item = db.scalar(query)
    if not item:
        raise HTTPException(status_code=404, detail="Support request not found")
    return item

@app.patch("/api/requests/{request_id}", response_model=RequestDetailRead)
def update_request(request_id: int, payload: RequestUpdate, db: Session = Depends(get_db)):
    query = (
        select(SupportRequest)
        .options(selectinload(SupportRequest.comments))
        .where(SupportRequest.id == request_id)
    )
    item = db.scalar(query)
    if not item:
        raise HTTPException(status_code=404, detail="Support request not found")

    changes = payload.model_dump(exclude_unset=True)
    for key, value in changes.items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item

@app.delete("/api/requests/{request_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_request(request_id: int, db: Session = Depends(get_db)):
    item = db.get(SupportRequest, request_id)
    if not item:
        raise HTTPException(status_code=404, detail="Support request not found")
    db.delete(item)
    db.commit()

@app.post("/api/requests/{request_id}/comments", response_model=CommentRead, status_code=status.HTTP_201_CREATED)
def add_comment(request_id: int, payload: CommentCreate, db: Session = Depends(get_db)):
    item = db.get(SupportRequest, request_id)
    if not item:
        raise HTTPException(status_code=404, detail="Support request not found")
    
    comment = TicketComment(
        request_id=request_id,
        author_name=payload.author_name,
        author_role=payload.author_role,
        comment=payload.comment
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment

# ----------------- BULLETIN BOARD & NOTICES -----------------
@app.get("/api/bulletin", response_model=list[BulletinRead])
def list_bulletin(
    category: str | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
):
    query = select(BulletinPost)
    if search:
        term = f"%{search.strip()}%"
        query = query.where(
            (BulletinPost.title.ilike(term))
            | (BulletinPost.content.ilike(term))
            | (BulletinPost.venue.ilike(term))
            | (BulletinPost.author.ilike(term))
        )
    if category and category != "All":
        query = query.where(BulletinPost.category == category)
    
    # Order pinned first, then newest
    return list(db.scalars(query.order_by(desc(BulletinPost.is_pinned), desc(BulletinPost.created_at))).all())

@app.post("/api/bulletin", response_model=BulletinRead, status_code=status.HTTP_201_CREATED)
async def create_bulletin(payload: BulletinCreate, db: Session = Depends(get_db)):
    post = BulletinPost(**payload.model_dump())
    db.add(post)
    db.commit()
    db.refresh(post)

    # Broadcast new announcement event to connected websockets
    await ws_manager.broadcast({
        "type": "new_bulletin",
        "post": {
            "id": post.id,
            "title": post.title,
            "category": post.category,
            "priority": post.priority,
            "author": post.author,
        }
    })
    return post

@app.post("/api/bulletin/{post_id}/interest")
def toggle_bulletin_interest(post_id: int, db: Session = Depends(get_db)):
    post = db.get(BulletinPost, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Bulletin post not found")
    post.interested_count += 1
    db.commit()
    db.refresh(post)
    return {"id": post.id, "interested_count": post.interested_count}

@app.patch("/api/bulletin/{post_id}/pin", response_model=BulletinRead)
def toggle_bulletin_pin(post_id: int, db: Session = Depends(get_db)):
    post = db.get(BulletinPost, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Bulletin post not found")
    post.is_pinned = not post.is_pinned
    db.commit()
    db.refresh(post)
    return post

@app.delete("/api/bulletin/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_bulletin(post_id: int, db: Session = Depends(get_db)):
    post = db.get(BulletinPost, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Bulletin post not found")
    db.delete(post)
    db.commit()

# ----------------- COMMUNITY CHAT -----------------
CHANNELS_METADATA = [
    {
        "id": "general",
        "name": "general-hub",
        "title": "#general-hub",
        "description": "Open campus square for campus news, general chatter & student discussions",
        "icon": "MessageSquare"
    },
    {
        "id": "lost-found",
        "name": "lost-and-found",
        "title": "#lost-and-found",
        "description": "Report misplaced campus IDs, water bottles, keys, gadgets & found items",
        "icon": "Search"
    },
    {
        "id": "tech-projects",
        "name": "tech-and-coding",
        "title": "#tech-and-coding",
        "description": "Collaborate on hackathons, project teams, coding doubts & tech clubs",
        "icon": "Code"
    },
    {
        "id": "hostel-mess",
        "name": "hostel-and-mess",
        "title": "#hostel-and-mess",
        "description": "Hostel room sharing, laundry schedules, food reviews & maintenance talks",
        "icon": "Building"
    },
    {
        "id": "academics",
        "name": "academic-circle",
        "title": "#academic-circle",
        "description": "Lecture notes, past question papers, assignment discussions & study tips",
        "icon": "BookOpen"
    }
]

@app.get("/api/community/channels")
def get_channels():
    return CHANNELS_METADATA

@app.get("/api/community/messages", response_model=list[MessageRead])
def list_messages(
    channel: str = Query(default="general"),
    limit: int = Query(default=100, le=200),
    db: Session = Depends(get_db),
):
    query = (
        select(CommunityMessage)
        .where(CommunityMessage.channel == channel)
        .order_by(CommunityMessage.created_at.asc())
        .limit(limit)
    )
    return list(db.scalars(query).all())

@app.post("/api/community/messages", response_model=MessageRead, status_code=status.HTTP_201_CREATED)
async def post_message(payload: MessageCreate, db: Session = Depends(get_db)):
    msg = CommunityMessage(**payload.model_dump())
    db.add(msg)
    db.commit()
    db.refresh(msg)

    # Broadcast new chat message over websocket
    await ws_manager.broadcast({
        "type": "new_chat_message",
        "message": {
            "id": msg.id,
            "channel": msg.channel,
            "user_name": msg.user_name,
            "user_role": msg.user_role,
            "department": msg.department,
            "content": msg.content,
            "likes": msg.likes,
            "created_at": msg.created_at.isoformat(),
        }
    })
    return msg

@app.post("/api/community/messages/{msg_id}/like")
async def like_message(msg_id: int, db: Session = Depends(get_db)):
    msg = db.get(CommunityMessage, msg_id)
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    msg.likes += 1
    db.commit()
    db.refresh(msg)

    await ws_manager.broadcast({
        "type": "message_liked",
        "message_id": msg.id,
        "channel": msg.channel,
        "likes": msg.likes
    })
    return {"id": msg.id, "likes": msg.likes}

@app.delete("/api/community/messages/{msg_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_message(msg_id: int, db: Session = Depends(get_db)):
    msg = db.get(CommunityMessage, msg_id)
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    channel = msg.channel
    db.delete(msg)
    db.commit()

    await ws_manager.broadcast({
        "type": "message_deleted",
        "message_id": msg_id,
        "channel": channel
    })

# ----------------- WEBSOCKET FOR REALTIME INTERACTION -----------------
@app.websocket("/api/ws/chat")
async def websocket_chat_endpoint(websocket: WebSocket):
    await ws_manager.connect(websocket)
    try:
        while True:
            raw_text = await websocket.receive_text()
            try:
                data = json.loads(raw_text)
                action = data.get("action")
                if action == "ping":
                    await websocket.send_text(json.dumps({"type": "pong"}))
                elif action == "typing":
                    await ws_manager.broadcast({
                        "type": "user_typing",
                        "user_name": data.get("user_name"),
                        "channel": data.get("channel")
                    })
            except Exception:
                pass
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
    except Exception:
        ws_manager.disconnect(websocket)
