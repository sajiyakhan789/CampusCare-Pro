# Software Requirements Specification (SRS)
## CampusCare — Campus Support Platform

### 1. Introduction
**Purpose:** Define the requirements for a campus support platform that helps students submit and track non-emergency campus service requests.

**Scope:** Students submit requests with a title, description, category, location, contact information, and priority. Support staff can review requests and update status and assignment. The dashboard summarizes request activity.

### 2. Stakeholders
- Student/requester
- Campus support staff (IT, hostel, maintenance, facilities)
- System administrator
- Faculty/lab evaluator

### 3. Functional requirements
- FR-01: The system shall allow a requester to submit a support request.
- FR-02: The system shall validate required fields and email format.
- FR-03: The system shall assign a unique ID to each request.
- FR-04: The system shall store category, location, priority, status, reporter and timestamps.
- FR-05: The system shall list requests newest first.
- FR-06: The system shall support searching and filtering requests.
- FR-07: The system shall allow a support operator to update status, priority and assignee.
- FR-08: The system shall display summary counts for total, submitted, in-progress, resolved/closed, and urgent-open requests.
- FR-09: The user shall be able to export the currently visible list as CSV.
- FR-10: The API shall return a useful 404 response for unknown request IDs.

### 4. Non-functional requirements
- NFR-01 Usability: responsive interface with clear labels and feedback.
- NFR-02 Maintainability: separate frontend, API, database models and schemas.
- NFR-03 Reliability: database-backed persistence and API validation.
- NFR-04 Performance: list and dashboard queries should remain responsive for typical lab-scale data.
- NFR-05 Security: production deployment must add authenticated users, role-based authorization, rate limits, HTTPS, secure secrets, audit logs and backups.
- NFR-06 Portability: local development should work on common operating systems with Python and Node.js.

### 5. Constraints and assumptions
- MVP is a lab demonstration, not an official university service.
- A submitted request does not guarantee emergency response; emergency matters must use official campus channels.
- The current MVP has no login system; staff-only actions are not protected. Do not expose it publicly without authentication and authorization.
- SQLite is the default local database. PostgreSQL can be used through Docker Compose.

### 6. Future scope
Authentication and roles, email notifications, attachments, comments/history, SLA tracking, department assignment rules, duplicate detection, campus directory, accessibility review, audit log, analytics and deployment pipeline.
