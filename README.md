# Live Attendance System

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![Node.js](https://img.shields.io/badge/Node.js-43853D)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248)
![Tests](https://img.shields.io/badge/Tests-75%2F75%20Passed-brightgreen)

A real-time attendance management backend that enables teachers to manage classes, mark attendance and allows students to view their attendance instantly using WebSockets.

## Features

- JWT authentication and role-based authorization
- Class management and student enrollment
- Real-time attendance marking and broadcasting
- Live attendance summary and individual status retrieval
- In-memory session management
- Bulk attendance persistence in MongoDB
- Duplicate record prevention and concurrent finalization protection

## Tech Stack

Node.js, TypeScript, Express.js, MongoDB, Mongoose, WebSocket (ws), Zod, JWT, bcrypt and Vitest.

## WebSocket Events

| Event | Description |
|---|---|
| `ATTENDANCE_MARKED` | Mark and broadcast attendance |
| `TODAY_SUMMARY` | Broadcast attendance summary |
| `MY_ATTENDANCE` | Retrieve individual attendance |
| `DONE` | Finalize and persist attendance |

## Project Structure

```text
live-attendance/
├── backend/    # REST APIs and WebSocket server
├── tests/      # Integration and end-to-end tests
├── .gitignore
└── README.md
```

## Getting Started

Clone the repository:

```bash
git clone https://github.com/Maitry-Gala/live-attendance.git
cd live-attendance/backend
npm install
```

Create a `.env` file inside `backend/`:

```env
PORT=your_port
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

- HTTP: `http://localhost:3000`
- WebSocket: `ws://localhost:3000/ws?token=JWT_TOKEN`

## Testing

With the backend running, open a separate terminal from the project root:

```bash
cd tests
npm install
npm test
```

**Test Results:**

```text
Test Files  1 passed (1)
Tests       75 passed (75)
```

All 75 tests from the provided assignment test suite passed, covering REST APIs, authentication, WebSocket events and end-to-end workflows.

## Design Assumptions

- One active attendance session at a time.
- Attendance is stored in memory until finalization.
- Unmarked students are automatically marked absent.
- Designed for a single server instance without historical attendance tracking.

## Author

[Maitry Gala](https://github.com/Maitry-Gala)
