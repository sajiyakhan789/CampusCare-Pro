import os
os.environ["DATABASE_URL"] = "sqlite:///./test_campuscare.db"
from fastapi.testclient import TestClient
from app.main import app
from app.database import init_db

init_db()
client = TestClient(app)

def sample_request():
    return {
        "title": "Wi-Fi not working in library",
        "description": "The campus Wi-Fi has been unavailable in the library since morning.",
        "category": "IT & Wi-Fi",
        "location": "Central Library",
        "reporter_name": "Test Student",
        "reporter_email": "student@example.com",
        "priority": "High"
    }

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_create_and_list_request():
    created = client.post("/api/requests", json=sample_request())
    assert created.status_code == 201
    body = created.json()
    assert body["title"] == sample_request()["title"]
    assert body["status"] == "Submitted"
    listed = client.get("/api/requests")
    assert listed.status_code == 200
    assert any(row["id"] == body["id"] for row in listed.json())

def test_update_status_and_dashboard():
    created = client.post("/api/requests", json=sample_request())
    request_id = created.json()["id"]
    updated = client.patch(f"/api/requests/{request_id}", json={"status": "In Progress", "assigned_to": "Facilities Team"})
    assert updated.status_code == 200
    assert updated.json()["status"] == "In Progress"
    assert updated.json()["assigned_to"] == "Facilities Team"
    stats = client.get("/api/dashboard")
    assert stats.status_code == 200
    assert stats.json()["total"] >= 1

def test_comments_flow():
    created = client.post("/api/requests", json=sample_request())
    request_id = created.json()["id"]
    comment_resp = client.post(
        f"/api/requests/{request_id}/comments",
        json={"author_name": "Staff Alice", "author_role": "Technician", "comment": "Checking the router now."}
    )
    assert comment_resp.status_code == 201
    assert comment_resp.json()["author_name"] == "Staff Alice"
    
    detail = client.get(f"/api/requests/{request_id}")
    assert detail.status_code == 200
    assert len(detail.json()["comments"]) >= 1

def test_bulletin_endpoints():
    bulletin = client.post("/api/bulletin", json={
        "title": "Annual Sports Meet 2026 Registration",
        "content": "Registration starts on Monday at the Sports Complex. Football, Cricket, Badminton & Track.",
        "category": "Event",
        "priority": "Normal",
        "event_date": "Dec 01, 2026",
        "venue": "Campus Main Stadium",
        "author": "Sports Council",
        "is_pinned": True
    })
    assert bulletin.status_code == 201
    post_id = bulletin.json()["id"]
    
    # Interest toggle
    interest = client.post(f"/api/bulletin/{post_id}/interest")
    assert interest.status_code == 200
    assert interest.json()["interested_count"] >= 1
    
    # Pin toggle
    pin = client.patch(f"/api/bulletin/{post_id}/pin")
    assert pin.status_code == 200
    assert pin.json()["is_pinned"] is False

def test_community_chat():
    msg = client.post("/api/community/messages", json={
        "channel": "general",
        "user_name": "Rahul Verma",
        "user_role": "Student",
        "department": "Mechanical '25",
        "content": "Does anyone have the syllabus copy for Thermodynamics?"
    })
    assert msg.status_code == 201
    msg_id = msg.json()["id"]

    # Like message
    like_resp = client.post(f"/api/community/messages/{msg_id}/like")
    assert like_resp.status_code == 200
    assert like_resp.json()["likes"] >= 1

    # List messages
    msgs = client.get("/api/community/messages?channel=general")
    assert msgs.status_code == 200
    assert any(m["id"] == msg_id for m in msgs.json())

def test_missing_request_returns_404():
    response = client.get("/api/requests/999999")
    assert response.status_code == 404
