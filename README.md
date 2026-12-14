AI Development Experience (Code0)
I used the Code0 VS Code extension while building this project. I reviewed and tested every suggestion before using it.

Task 1: Understanding project structure
What I asked: Explain the role of each folder and how the React frontend communicates with the Express and MongoDB backend.
How Code0 helped: It identified the frontend/backend separation, React page components, Express routes, Mongoose models, shared utilities, and API flow. It also helped trace data from api.js to server.js.
What I verified myself: Checked the routes, components, models, package configurations, and request flow in the repository.
Outcome: I gained a clearer understanding of the project architecture and could safely navigate and modify related frontend and backend features.
Task 2: Adding validation to the project API
What I asked: Add server-side validation for project details and protect invalid or incomplete requests.
How Code0 helped: It recommended Zod schemas, field validation, clear HTTP error responses, and the shared error handler. The project validation is implemented in projects.js.
What I verified myself: Tested the API in Postman using empty values, negative values, invalid mobile numbers, missing project types, excessive advances, and future dates.
Outcome: Invalid requests are rejected with appropriate 400 responses instead of creating incorrect project records.
Task 3: Fixing a payment-overrun bug
What I asked: Prevent project payments from exceeding the remaining project balance, especially when multiple requests happen quickly.
How Code0 helped: It suggested an atomic MongoDB update using findOneAndUpdate rather than separate read-and-update operations. This approach is implemented in projects.js.
What I verified myself: Reviewed the balance calculation and frontend payment limit, then checked that the API rejects payments greater than the remaining balance.
Outcome: Project records cannot receive more money than their project value, and concurrent payment requests remain within the correct limit.

# Construction Management System

## 1. Description
A MERN stack web application that helps construction teams manage
[projects, workers, materials, tasks, budgets - write what yours does].

**Problem it solves:** [Example: Small construction firms track work on paper
or Excel, which causes delays and lost data. This app keeps everything in one place.]

## 2. Features
- User registration and login (JWT authentication)
- [Create / edit / delete projects]
- [Manage workers or labour]
- [Track materials and expenses]
- [Task assignment and status tracking]
- Input validation and error handling

## 3. Technologies Used
| Layer | Technology |
|-------|-----------|
| Frontend | React.js, [Axios, React Router, CSS/Tailwind] |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Auth | JWT, bcrypt |
| Tools | VS Code, Git, Postman, Code0 |

## 4. Architecture
React (frontend) → REST API (Express) → Mongoose → MongoDB

- `models/` - database schemas
- `controllers/` - business logic
- `routes/` - API endpoints
- `middleware/` - auth and error handling

## 5. Setup and Installation
**Requirements:** Node.js, npm, MongoDB Atlas account (or local MongoDB)

```bash
git clone https://github.com/YOUR_USERNAME/construction-management-system.git
cd construction-management-system
```

**Backend**
```bash
cd backend
npm install
cp .env.example .env
```
Open `.env` and add your own values.

**Frontend**
```bash
cd frontend
npm install
```

## 6. Running the Application
```bash
# Terminal 1 - backend
cd backend
npm start        # runs on http://localhost:5000

# Terminal 2 - frontend
cd frontend
npm start        # runs on http://localhost:3000
```

## 7. API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/projects | Get all projects |
| POST | /api/projects | Create project |

## 8. Testing
- Tested all API endpoints using Postman
- Tested login, create, update, delete workflows manually
- Checked that data is saved correctly in MongoDB

## 9. AI Development Experience (Code0)
I used the Code0 VS Code extension during development to [short summary].
I reviewed and tested every suggestion myself before using it.

| # | Task | How Code0 helped | What I verified myself | Outcome |
|---|------|------------------|------------------------|---------|
| 1 | Understanding the project structure | [what you asked] | [what you checked] | [result] |
| 2 | Creating an API (e.g. projects CRUD) | | Tested in Postman | |
| 3 | Fixing a bug | | Reproduced the bug, confirmed fix | |
| 4 | Adding validation | | Tried invalid inputs | |
| 5 | Refactoring / testing | | | |
