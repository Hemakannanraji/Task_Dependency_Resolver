# Smart Task Dependency Resolver

A full-stack MERN app to manage tasks and enforce dependency rules. Tasks cannot be completed unless all their dependencies are complete.

## Features
- Email/password login with JWT-based sessions
- Role-based access (Admin, Manager, User)
- Task CRUD with dependency validation
- Status visualization: Pending, In Progress, Completed, Blocked
- Dashboard stats and dependency map
- Due date tracking with overdue alerts

## Tech Stack
- Frontend: React (Vite), Tailwind CSS, Axios
- Backend: Node.js, Express
- Database: MongoDB with Mongoose

## Project Structure
```
smart-task-dependency-resolver/
  client/
  server/
```

## Setup

### 1) Backend
```
cd server
npm install
```

Create `server/.env`:
```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/smart_task_dependency_resolver
JWT_SECRET=your_jwt_secret_here
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=hema2005kannan@gmail.com
ADMIN_PASSWORD=change_this_password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_gmail_address@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=Smart Task Resolver <your_gmail_address@gmail.com>
REMINDER_HOUR=8
REMINDER_MINUTE=0
REMINDER_TZ=Asia/Kolkata
```

Run the server:
```
npm run dev
```

### 2) Frontend
```
cd client
npm install
```

Create `client/.env`:
```
VITE_API_URL=http://localhost:5000
VITE_DEMO_ADMIN_EMAIL=hema2005kannan@gmail.com
VITE_DEMO_ADMIN_PASSWORD=change_this_password
```

Run the client:
```
npm run dev
```

## API Endpoints
- `POST /auth/register`
- `POST /auth/login`
- `POST /tasks`
- `GET /tasks`
- `PUT /tasks/:id`
- `DELETE /tasks/:id`
- `PATCH /tasks/:id/complete`

## Roles
- `Admin` and `Manager` can delete tasks.
- All logged-in users can create, update, and complete tasks.
