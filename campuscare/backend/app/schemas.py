from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field

Category = Literal[
    "IT & Wi-Fi",
    "Hostel",
    "Classroom",
    "Electrical",
    "Water & Plumbing",
    "Cleanliness",
    "Security",
    "Labs & Equipment",
    "Cafeteria & Mess",
    "Library",
    "Medical & Health",
    "Other"
]

Priority = Literal["Low", "Medium", "High", "Urgent"]
Status = Literal["Submitted", "In Progress", "Resolved", "Closed"]

class CommentCreate(BaseModel):
    author_name: str = Field(min_length=2, max_length=100)
    author_role: str = Field(default="Staff", max_length=50)
    comment: str = Field(min_length=1, max_length=1000)

class CommentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    request_id: int
    author_name: str
    author_role: str
    comment: str
    created_at: datetime

class RequestCreate(BaseModel):
    title: str = Field(min_length=5, max_length=150)
    description: str = Field(min_length=10, max_length=3000)
    category: str = Field(default="IT & Wi-Fi")
    location: str = Field(min_length=2, max_length=120)
    reporter_name: str = Field(min_length=2, max_length=100)
    reporter_email: EmailStr
    priority: Priority = "Medium"
    attachment_url: str | None = None

class RequestUpdate(BaseModel):
    status: Status | None = None
    priority: Priority | None = None
    assigned_to: str | None = Field(default=None, max_length=100)
    resolution_notes: str | None = Field(default=None, max_length=2000)

class RequestRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    description: str
    category: str
    location: str
    reporter_name: str
    reporter_email: str
    priority: str
    status: str
    assigned_to: str | None
    resolution_notes: str | None
    attachment_url: str | None
    created_at: datetime
    updated_at: datetime

class RequestDetailRead(RequestRead):
    comments: list[CommentRead] = []

class BulletinCreate(BaseModel):
    title: str = Field(min_length=5, max_length=200)
    content: str = Field(min_length=10, max_length=5000)
    category: str = Field(default="General Notice", max_length=50)
    priority: str = Field(default="Normal")
    event_date: str | None = None
    venue: str | None = None
    author: str = Field(default="Campus Administration", max_length=120)
    is_pinned: bool = False

class BulletinRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    content: str
    category: str
    priority: str
    event_date: str | None
    venue: str | None
    author: str
    is_pinned: bool
    interested_count: int
    created_at: datetime

class MessageCreate(BaseModel):
    channel: str = Field(default="general", max_length=50)
    user_name: str = Field(min_length=2, max_length=100)
    user_role: str = Field(default="Student", max_length=50)
    department: str = Field(default="Student", max_length=80)
    content: str = Field(min_length=1, max_length=2000)

class MessageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    channel: str
    user_name: str
    user_role: str
    department: str
    content: str
    likes: int
    created_at: datetime

class DashboardStats(BaseModel):
    total: int
    submitted: int
    in_progress: int
    resolved: int
    urgent: int
    total_announcements: int = 0
    total_messages: int = 0
