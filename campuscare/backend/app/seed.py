from datetime import datetime, timezone, timedelta
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from .models import SupportRequest, TicketComment, BulletinPost, CommunityMessage

HELPLINE_DATA = [
    {
        "name": "Campus Medical & Emergency Unit",
        "phone": "+91 98765 11001",
        "category": "Medical Emergency",
        "hours": "24/7 round the clock",
        "location": "Near Health Centre, Ground Floor"
    },
    {
        "name": "Chief Campus Security Control Room",
        "phone": "+91 98765 11002",
        "category": "Security & Safety",
        "hours": "24/7 security patrol",
        "location": "Main Entrance Gate 1"
    },
    {
        "name": "Central IT & Network Helpdesk",
        "phone": "+91 98765 11003",
        "category": "IT Support",
        "hours": "8:30 AM - 8:00 PM (Mon-Sat)",
        "location": "Computer Centre, 2nd Floor"
    },
    {
        "name": "Dean of Student Welfare (DSW)",
        "phone": "+91 98765 11004",
        "category": "Student Affairs",
        "hours": "9:00 AM - 5:30 PM",
        "location": "Admin Block, Room 104"
    },
    {
        "name": "Hostel Chief Warden Office",
        "phone": "+91 98765 11005",
        "category": "Hostel Affairs",
        "hours": "8:00 AM - 10:00 PM",
        "location": "Central Hostel Complex"
    },
    {
        "name": "Campus Anti-Ragging & Mental Wellness Helpline",
        "phone": "+91 98765 11006",
        "category": "Confidential Support",
        "hours": "24/7 Toll-free & Confidential",
        "location": "Student Counseling Cell"
    }
]

def seed_database(db: Session):
    now = datetime.now(timezone.utc)
    
    # 1. Seed Support Requests if none exist
    request_count = db.scalar(select(func.count()).select_from(SupportRequest)) or 0
    if request_count == 0:
        req1 = SupportRequest(
            title="High-speed Wi-Fi router reboot loop in Central Library 2nd Floor",
            description="The Wi-Fi access point in the reading hall keeps dropping connection every 3 minutes. Over 60 students studying for semester exams are unable to access research portals.",
            category="IT & Wi-Fi",
            location="Central Library, 2nd Floor Reading Hall B",
            reporter_name="Aarav Sharma",
            reporter_email="aarav.s@campus.edu",
            priority="Urgent",
            status="In Progress",
            assigned_to="Rajesh Kumar (Network Eng)",
            resolution_notes="Checked switch port 14. Firmware mismatch identified on AP-04. Firmware patch scheduled for 3 PM.",
            created_at=now - timedelta(hours=3),
            updated_at=now - timedelta(hours=1)
        )
        
        req2 = SupportRequest(
            title="Water leakage in Hostel Block C Washroom (3rd Floor)",
            description="The main overhead tap in the 3rd floor west wing washroom is continuously leaking and overflowing near Room 312.",
            category="Water & Plumbing",
            location="Hostel Block C, 3rd Floor West",
            reporter_name="Priya Patel",
            reporter_email="priya.p@campus.edu",
            priority="High",
            status="Submitted",
            assigned_to=None,
            created_at=now - timedelta(hours=5),
            updated_at=now - timedelta(hours=5)
        )
        
        req3 = SupportRequest(
            title="Projector HDMI signal flickering in Room 302 Lecture Hall",
            description="During morning lectures, the ceiling projector loses display every time laptop resolution changes. Audio jack also has grounding buzz.",
            category="Classroom",
            location="Academic Block 1, Room 302",
            reporter_name="Dr. Sneha Roy",
            reporter_email="sneha.roy@campus.edu",
            priority="Medium",
            status="Resolved",
            assigned_to="Manoj (AV Tech)",
            resolution_notes="Replaced the wall plate HDMI connector and tested with multiple laptops. Audio line re-grounded.",
            created_at=now - timedelta(days=1),
            updated_at=now - timedelta(hours=4)
        )

        req4 = SupportRequest(
            title="Solar water heater not functioning in Boys Hostel 2",
            description="No hot water supply since past two mornings in BH-2 North Wing. Temperature gauge shows ambient reading.",
            category="Hostel",
            location="Boys Hostel 2, North Wing",
            reporter_name="Rohan Verma",
            reporter_email="rohan.v@campus.edu",
            priority="High",
            status="In Progress",
            assigned_to="Suresh (Estate Maintenance)",
            resolution_notes="Thermostat relay tripped. Electrician is replacing the heating element today.",
            created_at=now - timedelta(hours=8),
            updated_at=now - timedelta(hours=2)
        )

        req5 = SupportRequest(
            title="Laboratory 4 Oscilloscope channel 2 calibration error",
            description="Digital oscilloscope DSO-09 in Electronics Lab 4 displays offset error on Channel 2 during waveform capture.",
            category="Labs & Equipment",
            location="ECE Department, Lab 4, Bench 9",
            reporter_name="Ananya Iyer",
            reporter_email="ananya.i@campus.edu",
            priority="Low",
            status="Submitted",
            assigned_to=None,
            created_at=now - timedelta(days=2),
            updated_at=now - timedelta(days=2)
        )

        db.add_all([req1, req2, req3, req4, req5])
        db.commit()
        db.refresh(req1)
        db.refresh(req3)
        db.refresh(req4)

        # Seed comments
        c1 = TicketComment(
            request_id=req1.id,
            author_name="Rajesh Kumar",
            author_role="Network Eng",
            comment="I have inspected the AP logs. Signal attenuation detected on trunk line. Testing spare unit right now.",
            created_at=now - timedelta(hours=2)
        )
        c2 = TicketComment(
            request_id=req1.id,
            author_name="Aarav Sharma",
            author_role="Student",
            comment="Thanks for the quick response! Signal is partially back on the south corner.",
            created_at=now - timedelta(hours=1)
        )
        c3 = TicketComment(
            request_id=req3.id,
            author_name="Manoj",
            author_role="AV Technician",
            comment="Cable replaced and test run completed successfully for 45 minutes.",
            created_at=now - timedelta(hours=4)
        )
        db.add_all([c1, c2, c3])
        db.commit()

    # 2. Seed Bulletin Posts if none exist
    bulletin_count = db.scalar(select(func.count()).select_from(BulletinPost)) or 0
    if bulletin_count == 0:
        b1 = BulletinPost(
            title="🚨 Urgent: Scheduled Campus Power Grid Maintenance this Saturday",
            content="Please note that campus electrical substation transformers will undergo mandatory annual safety testing this Saturday from 06:00 AM to 11:30 AM. Essential backup generators will power hostels and server rooms. Please plan lab equipment shutdowns accordingly.",
            category="Urgent Alert",
            priority="Urgent",
            event_date="Saturday, Nov 07 · 06:00 AM - 11:30 AM",
            venue="All Academic Blocks & Hostels",
            author="Chief Estate & Electrical Officer",
            is_pinned=True,
            interested_count=142,
            created_at=now - timedelta(hours=10)
        )
        b2 = BulletinPost(
            title="🎪 'INNOVENTUM 2026' - Annual National Campus Hackathon Registrations Open!",
            content="The flagship 36-hour national hackathon returns with prizes worth ₹2,50,000! Tracks include AI for Healthcare, Campus Sustainability, Web3, and Open Innovation. Form teams of 3-4 students. Free mentor workshops on Saturday.",
            category="Event",
            priority="High",
            event_date="Nov 21 - 22, 2026",
            venue="Central Auditorium & Innovation Incubation Centre",
            author="Coding & Innovation Club (ACM / GDSC)",
            is_pinned=True,
            interested_count=289,
            created_at=now - timedelta(days=1)
        )
        b3 = BulletinPost(
            title="💼 Microsoft & Google Campus Placement Drive — Slot 1 Shortlists & Schedule",
            content="Placement cell has released the written round shortlists for Software Engineering and Cloud Operations profiles. Shortlisted students must report in formal attire with 3 hard copies of their resume and university ID card.",
            category="Placement",
            priority="High",
            event_date="Tuesday, Nov 10 · 09:00 AM Sharp",
            venue="Training & Placement Block, 3rd Floor Seminar Hall",
            author="Career Development & Placement Cell",
            is_pinned=False,
            interested_count=374,
            created_at=now - timedelta(days=2)
        )
        b4 = BulletinPost(
            title="📚 Mid-Semester Examination Timetable Published for All Semesters",
            content="The finalized exam schedule for Odd Semester 2026 has been uploaded to the student portal. Any clash between elective subjects must be reported to the Controller of Examinations before 4:00 PM Thursday.",
            category="Academic",
            priority="Normal",
            event_date="Starts Nov 16, 2026",
            venue="Assigned Exam Halls (Check Hall Ticket)",
            author="Office of Controller of Examinations",
            is_pinned=False,
            interested_count=512,
            created_at=now - timedelta(days=3)
        )
        b5 = BulletinPost(
            title="☕ Campus Cafeteria & Night Canteen Extended Hours for Exam Month",
            content="Starting this week, the Central Night Canteen near Student Activity Centre will remain open until 02:30 AM daily with hot beverage vending, snacks, and healthy meal options.",
            category="Hostel & Living",
            priority="Normal",
            event_date="Daily · Open till 02:30 AM",
            venue="Student Activity Centre (SAC) Ground Floor",
            author="Hostel & Mess Management Committee",
            is_pinned=False,
            interested_count=198,
            created_at=now - timedelta(days=4)
        )
        db.add_all([b1, b2, b3, b4, b5])
        db.commit()

    # 3. Seed Community Messages if none exist
    message_count = db.scalar(select(func.count()).select_from(CommunityMessage)) or 0
    if message_count == 0:
        msgs = [
            # General channel
            CommunityMessage(
                channel="general",
                user_name="Aarav Sharma",
                user_role="Student",
                department="Computer Science '26",
                content="Hey everyone! Anyone forming a team for the upcoming Innoventum 2026 hackathon? Looking for someone skilled in FastAPI/Node and UI design! 🚀",
                likes=8,
                created_at=now - timedelta(hours=4)
            ),
            CommunityMessage(
                channel="general",
                user_name="Tanvi Deshmukh",
                user_role="Club Lead",
                department="Robotics Club President",
                content="Reminder: Robotics Club open orientation is happening today at 5:30 PM in Mech Block Seminar Hall. Free pizza and demo drones! 🍕🤖",
                likes=15,
                created_at=now - timedelta(hours=3)
            ),
            CommunityMessage(
                channel="general",
                user_name="Dr. Sneha Roy",
                user_role="Faculty",
                department="Department of ECE",
                content="The signal processing lab assignment deadline is extended till Friday midnight due to the library maintenance. Please submit via the portal.",
                likes=34,
                created_at=now - timedelta(hours=1)
            ),
            
            # Lost and found channel
            CommunityMessage(
                channel="lost-found",
                user_name="Kabir Mehta",
                user_role="Student",
                department="Mechanical '25",
                content="[FOUND] Blue Milton insulated steel water bottle found on Table 14 in Central Library 1st floor reading room. Kept with the librarian desk.",
                likes=5,
                created_at=now - timedelta(hours=6)
            ),
            CommunityMessage(
                channel="lost-found",
                user_name="Simran Kaur",
                user_role="Student",
                department="Civil Eng '27",
                content="[LOST] Lost a black Casio fx-991CW scientific calculator near Academic Block 2 stairs around 11:30 AM. Has my name engraved on back. Please DM if spotted! 🙏",
                likes=11,
                created_at=now - timedelta(hours=2)
            ),

            # Tech and projects channel
            CommunityMessage(
                channel="tech-projects",
                user_name="Devansh Gupta",
                user_role="Student",
                department="IT '25",
                content="Built an open-source campus bus timing tracker using React & Leaflet! Looking for beta testers: check the GitHub link in our campus discord! ⭐",
                likes=22,
                created_at=now - timedelta(hours=7)
            ),
            CommunityMessage(
                channel="tech-projects",
                user_name="Rhea Sen",
                user_role="TA",
                department="AI Research Lab",
                content="GPU cluster access forms for final year capstone projects have been opened. Make sure your faculty advisor co-signs the request.",
                likes=12,
                created_at=now - timedelta(hours=5)
            ),

            # Hostel and mess channel
            CommunityMessage(
                channel="hostel-mess",
                user_name="Karan Malhotra",
                user_role="Student",
                department="Hostel Block A (Room 214)",
                content="Special South Indian Dosa & Filter Coffee night in Mess 2 today! Line is moving pretty fast.",
                likes=19,
                created_at=now - timedelta(hours=2)
            ),
            CommunityMessage(
                channel="hostel-mess",
                user_name="Pooja Nair",
                user_role="Student",
                department="Girls Hostel 1",
                content="The laundry room automated token machine on ground floor was restocked this morning.",
                likes=7,
                created_at=now - timedelta(hours=1)
            ),

            # Academics channel
            CommunityMessage(
                channel="academics",
                user_name="Varun Chandra",
                user_role="Student",
                department="ECE '26",
                content="Compiled handwritten lecture notes for Digital Communication (Units 1-4) with solved numericals. Uploaded to the community drive! 📑",
                likes=41,
                created_at=now - timedelta(hours=8)
            )
        ]
        db.add_all(msgs)
        db.commit()
