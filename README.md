# Todo List Application

Full-stack Todo manager built with Express.js, MongoDB, and React (Vite). Supports CRUD, status tracking (pending / in-progress / completed), pagination, and loading feedback.

## Prerequisites
- Node.js 18+
- MongoDB running locally or a connection string for Atlas

## Setup
1) Backend
```bash
cd server
cp .env.example .env # set MONGODB_URI and PORT if needed
npm install
npm run dev
```
The API serves at `http://localhost:4000` by default.

2) Frontend
```bash
cd client
npm install
npm run dev
```
Vite dev server runs at `http://localhost:5173` and proxies `/api` to the backend.

## API
- `GET /api/todos?page=1&limit=10&status=` — list with pagination and optional status filter.
- `POST /api/todos` — create `{ title: string, description?: string, status?: pending|in-progress|completed }`.
- `PUT /api/todos/:id` — update any of the fields above.
- `DELETE /api/todos/:id` — delete a todo.
- `GET /api/health` — health check.

## Frontend Features
- Create, edit, delete todos
- Status selector and filter
- Pagination controls with page size options
- Loading states for fetch and submit
- Error messaging

## Testing quickstart
- With both servers running, open `http://localhost:5173` and interact with the UI.
- Use tools like Postman or `curl` to hit the API directly if desired.
