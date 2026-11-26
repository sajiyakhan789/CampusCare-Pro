# Architecture and Design Notes

## Architecture
```mermaid
flowchart TD
  Student[Student / Support Operator] --> UI[React + TypeScript UI]
  UI -->|HTTP JSON| API[FastAPI REST API]
  API --> Schemas[Pydantic validation]
  API --> ORM[SQLAlchemy ORM]
  ORM --> DB[(SQLite / PostgreSQL)]
```

## Main data entity
**SupportRequest**
- id: integer primary key
- title, description: request summary and details
- category, location: classification and campus location
- reporter_name, reporter_email: requester contact
- priority: Low / Medium / High / Urgent
- status: Submitted / In Progress / Resolved / Closed
- assigned_to: optional staff/team label
- created_at, updated_at: timestamps

## Request lifecycle
```mermaid
stateDiagram-v2
  [*] --> Submitted
  Submitted --> InProgress: staff starts work
  InProgress --> Resolved: issue fixed
  Resolved --> Closed: request closed
  Resolved --> InProgress: reopened for more work
```

## REST API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/requests` | Create request |
| GET | `/api/requests` | List/search/filter requests |
| GET | `/api/requests/{id}` | Get one request |
| PATCH | `/api/requests/{id}` | Update status, priority or assignee |
| DELETE | `/api/requests/{id}` | Delete request (demo/admin feature) |
| GET | `/api/dashboard` | Summary counts |

## Design decisions
- REST API keeps frontend and backend independently testable.
- Pydantic validates input at the API boundary.
- SQLAlchemy separates persistence logic from endpoint code.
- SQLite reduces local setup friction; PostgreSQL is available for a more realistic deployment.
