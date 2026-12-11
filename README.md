# CampusBuzz — Student Community Platform

A Reddit-inspired full-stack platform for students to connect, join campus communities, share posts and participate in discussions. Administrators manage accounts, communities and content through a dedicated dashboard.

## Links

- Live frontend: https://campus-buzz-ruby.vercel.app
- Backend health: https://campusbuzz-api-2u5p.onrender.com/api/health
- Repository: https://github.com/NAVEENU90/CampusBuzz

## Features

### Students
- Registration, login and role-based access
- Home feed with latest/top sorting, pagination and compact/card views
- Discover, join and leave communities
- Create posts with optional image URLs, upvote/downvote, comment and delete own posts
- Search posts and communities
- Profile editing and password changes
- Responsive navigation and light, dark and system themes

### Administrators
- Dashboard with student, community, post and comment counts
- Activity and student growth charts with 7, 30 and 90-day filters
- Student account blocking/unblocking
- Post moderation, search, filters and pagination
- Community creation, editing and deletion
- Account settings

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS v4, React Router, Axios |
| UI | Lucide React, Phosphor Icons, Geist, Motion, Recharts, NumberFlow, React Hot Toast |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB Atlas |
| Authentication | JWT, bcryptjs |
| Deployment | Vercel, Render |

## Architecture

```mermaid
flowchart LR
  A[React frontend] -->|Axios REST requests / Bearer JWT| B[Express API]
  B --> C[Authentication and authorization middleware]
  C --> D[Controllers]
  D --> E[Mongoose models]
  E --> F[(MongoDB)]
```

## Project structure

```text
CampusBuzz/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── student/
│   │   │   └── admin/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── server.js
│   └── package.json
└── README.md
```

## Getting started

Prerequisites: Node.js compatible with the project dependencies, npm and a MongoDB database. Use a separate development database.

```bash
git clone https://github.com/NAVEENU90/CampusBuzz.git
cd CampusBuzz
cd server
npm install
```

Create `server/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Generate a secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

```bash
npm run dev
```

In another terminal, from the project root:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open http://localhost:5173. Register a student account. Provision an administrator privately in the database using a properly hashed password; public registration must never grant admin privileges. MongoDB transactions used for deletion require a replica set or supported sharded cluster (Atlas supports transactions).

## REST API overview

All paths below are relative to `/api`. Protected endpoints require a Bearer token; admin endpoints also require the administrator role.

| Method | Path | Purpose |
|---|---|---|
| GET | /health | Health check |
| POST | /auth/register | Register student |
| POST | /auth/login | Login |
| GET | /auth/me | Current account |
| GET | /communities | List communities |
| GET | /communities/:id | Community details |
| POST | /communities/:id/join | Toggle membership |
| GET | /posts | Feed, sorting and pagination |
| POST | /posts | Create post |
| GET | /posts/:id | Post details |
| DELETE | /posts/:id | Delete own post or moderate as admin |
| PATCH | /posts/:id/vote | Set vote (1, -1, 0) |
| GET, POST | /posts/:id/comments | List or create comments |
| PATCH | /profile | Update profile |
| PATCH | /profile/password | Change password |
| GET | /search?q=keyword | Search |
| GET | /admin/stats | Dashboard totals |
| GET | /admin/analytics?days=7 | Analytics (7, 30, 90 days) |
| GET | /admin/users | List users |
| PATCH | /admin/users/:id/block | Toggle blocked status |
| GET | /admin/posts | Moderation list |
| POST | /admin/communities | Create community |
| PATCH, DELETE | /admin/communities/:id | Edit or delete community |

## Data model

- User: name, username, email, password hash, avatar, role, isBlocked.
- Community: name, slug, description, icon, members, createdBy.
- Post: title, content, image, author, community, upvotes, downvotes.
- Comment: post, author, content.

All models use timestamps. Relationships use MongoDB ObjectIds.

## Security design

Password hashing, expiring JWTs, protected routes, backend role and ownership checks, blocked-account checks, input validation, restricted CORS and environment-based secrets. Never commit real environment files or publish administrator credentials.

## Build and deployment

Run `npm run build` in client. Vercel uses client as root and dist as output. Render uses server as root, npm install as build command and npm start as start command. Configure VITE_API_URL on Vercel and CLIENT_URL, MONGO_URI, JWT_SECRET and NODE_ENV on Render. Verify the production API and frontend after deployment.

## Limitations and future improvements

- In-memory authentication: reload requires login; refresh tokens and token revocation are future improvements.
- Admin pagination is client-side.
- Images use URLs rather than file uploads.
- Comments are flat; nested replies and notifications are future features.
- Analytics count existing records, not an immutable audit history.
- Dialog keyboard focus management and automated tests need further work.

## Release status

The planned implementation and UI redesign have been documented. Final local tests, build and redeployment of the redesign must be confirmed before claiming the latest release is live.

## Author

Naveen U. — [GitHub](https://github.com/NAVEENU90)
