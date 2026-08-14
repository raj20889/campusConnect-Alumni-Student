# CampusConnect (MERN)

Alumni ko apne college ke verified current students se connect karne ka platform — documents
(marksheet, transcript, certificate, NOC), campus tasks aur networking ke liye.

## Stack
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT auth, Socket.IO (real-time chat)
- **Frontend**: React (Vite), React Router, Axios, Socket.IO client

## Folder structure
```
campusconnect/
  backend/     -> Express API + MongoDB models
  frontend/    -> React app (Vite)
```

## Core flow implemented
1. Alumni/student register (student needs admin approval — `verificationStatus`).
2. Alumni selects a college → sees only **approved** verified students.
3. Alumni sends a request → student accepts/rejects.
4. Once **accepted**, chat unlocks (real-time via Socket.IO).
5. Student marks task **completed** (optional proof link) → payment marked paid.
6. Alumni rates the student → rating aggregates on the student's profile.
7. Admin panel: approve/reject student ID verification, add colleges.

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# edit .env: set MONGO_URI (local mongod or MongoDB Atlas) and a strong JWT_SECRET
npm install
npm run dev        # nodemon, or `npm start` for plain node
```
Runs on `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Runs on `http://localhost:5173` (Vite dev server proxies `/api` to the backend).

### 3. First-time data
- Register as an **admin**: the register endpoint only allows `alumni`/`student` from the UI.
  Create the first admin directly in MongoDB, e.g. via `mongosh`:
  ```js
  use campusconnect
  db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
  ```
  (Register normally first, then promote yourself.)
- As admin, add a college in `/admin`.
- Register as a student for that college (upload/paste an ID card link) → wait for admin approval.
- Register as alumni for the same college → go to "Find students" → send a request.

## API summary
| Method | Route | Who |
|---|---|---|
| POST | `/api/auth/register` | public |
| POST | `/api/auth/login` | public |
| GET | `/api/auth/me` | authenticated |
| GET | `/api/colleges` | public |
| POST | `/api/colleges` | admin |
| GET | `/api/students?college=` | alumni/admin |
| POST | `/api/requests` | alumni |
| GET | `/api/requests/mine` | alumni/student |
| PATCH | `/api/requests/:id/respond` | student |
| PATCH | `/api/requests/:id/complete` | student |
| PATCH | `/api/requests/:id/cancel` | alumni |
| GET/POST | `/api/messages/:requestId` | request parties, after accept |
| POST | `/api/ratings` | alumni, after completion |
| GET | `/api/admin/students?status=` | admin |
| PATCH | `/api/admin/students/:id/verify` | admin |

## Not included yet (documented as future work in the original plan)
- Real file upload for ID cards / documents (currently just a URL field — plug in S3/Cloudinary)
- Escrow-style payments (currently a simple pending/paid flag, no payment gateway wired in)
- OTP verification before marking a task complete
- Courier tracking integration
- Referrals / mentorship / placements modules

This is a working MVP skeleton — auth, verification, requests, chat and ratings all function
end-to-end once MongoDB is connected.
