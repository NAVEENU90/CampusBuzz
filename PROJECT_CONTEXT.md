# CampusBuzz — Project Context

## 1. Overview
CampusBuzz is a Reddit-inspired community platform for students of a single college. Students join communities, publish posts, discuss topics, vote and comment. Administrators manage communities, students and inappropriate content.

Goal: build a portfolio-ready MERN MVP; original one-day target superseded by a two-day remaining-work plan.

## 2. Current status — 2026-12-09
- Setup completed and initial frontend build confirmed. Student and admin frontend code provided through Phase 3 Step 18 (Admin Settings). Later dark theme updates provided; local verification pending.
- Backend dependencies and placeholder files prepared; server, database connection, models and APIs not implemented or tested yet.
- Next exact step: Phase 4 Step 1 — configure Express server and MongoDB connection. Start tomorrow (2026-12-10).
- Remaining estimate: 10–13 hours, including backend 5–6h, integration 3–4h, testing 1–2h and deployment/README 1h. Allow extra time for debugging.

## 3. Stack
- Client: React, Vite, JavaScript, Tailwind CSS v4, React Router DOM, Axios, Lucide React, React Hot Toast, SweetAlert2, Recharts, Auth Context (pending implementation).
- Server: Node.js, Express, ES modules, Mongoose, MongoDB, dotenv, cors, jsonwebtoken, bcryptjs.
- Optional: Cloudinary for image uploads.
- Deployment target: Vercel (client), Render (server), MongoDB Atlas.
- Development: Windows, VS Code, npm, Git Bash for folder creation.

## 4. Scope and roles
### Student — MVP
- Register, login, logout; view profile.
- Browse and join admin-created communities.
- View feed, filter by community, sort by newest or top score.
- Create text posts, view details, delete own posts.
- Upvote/downvote; toggle or switch an existing vote.
- Add and view flat comments.

### Admin — MVP
- Dashboard counts for students, communities and posts.
- Create communities, view students and posts.
- Delete inappropriate posts; block/unblock students.
- Admin role must be assigned securely, never by public registration.

### Added frontend scope
Student and admin settings, admin community editing/deletion, search and chart preview. Real profile/password updates require backend endpoints.

### Stretch features (only after core MVP)
Image posts, bookmarks, report submission/review, announcements, profile editing, search, polished trending sidebar.

### Version 2
Nested comments, karma, student email verification, anonymous posts, chat, notifications, user-created communities, advanced ranking.

## 5. UI — final theme
Dark Charcoal + Emerald Green, permanent dark theme (no toggle currently). Inter font. Tailwind v4 via @tailwindcss/vite and @import "tailwindcss". Use existing campus-* utilities.

| Token | Value |
|---|---|
| campus-bg | #0D1117 |
| campus-card | #161B22 |
| campus-secondary | #10151B |
| campus-primary | #16A34A |
| campus-hover | #15803D |
| campus-accent | #4ADE80 |
| campus-text | #F0F6FC |
| campus-muted | #9CA3AF |
| campus-border | #30363D |

Use dark toast styling and reusable SweetAlert2 confirmAction utility; no native alert/confirm. Responsive student layout: Navbar, left Sidebar, center Outlet, RightSidebar on xl screens. Admin layout: separate sidebar/navbar and Outlet. Create Post and community create/edit use blurred backdrop modals. Login/register use two-column layout with right-side student photo. Hardcoded old colors may still require cleanup; prefer accent for small green text and hover green for white-text buttons if contrast is insufficient.
Default mock communities: General, Coding, Academics, Placements, Memes. Events, Sports and Announcements remain optional planned additions.

## 6. Data models (planned)
All models use timestamps. References are MongoDB ObjectIds.
- User: name, username (unique), email (unique), password (hash, excluded from normal responses), avatar (optional), role (student/admin, default student), isBlocked (default false).
- Community: name, slug (unique), description, icon (optional), members (User refs), createdBy (User ref).
- Post: title, content, image (optional), author (User ref), community (Community ref), upvotes (User refs), downvotes (User refs). Score = upvotes.length - downvotes.length. Vote updates must prevent duplicates and membership in both arrays; use atomic updates.
- Comment: post (Post ref), author (User ref), content.
- Bookmark (stretch): user, post; unique compound index on user + post.
- Report (stretch): post, reportedBy, reason, status (pending/resolved/dismissed).

Relationships: User creates many posts/comments; Community contains many posts and has many members; Post has many comments; bookmarks/reports connect users to posts.

## 7. Planned routes
Client: /login, /register, /, /communities, /communities/:id, /posts/:id, /create-post, /profile, /admin, /admin/students, /admin/posts, /admin/communities. Also implemented UI routes /settings, /admin/settings, /community/:id and /post/:id (aliases), /explore (redirect to /communities). Stretch: /bookmarks, /admin/reports.

REST API:
- POST /api/auth/register, POST /api/auth/login, GET /api/auth/me
- GET /api/posts (optional community, sort, page), POST /api/posts
- GET /api/posts/:id, DELETE /api/posts/:id
- PATCH /api/posts/:id/vote (value: -1, 0, or 1; client toggles same vote to 0)
- GET /api/posts/:id/comments, POST /api/posts/:id/comments
- GET /api/communities, GET /api/communities/:id
- POST /api/communities/:id/join (toggle membership)
- GET /api/admin/stats, GET /api/admin/users
- PATCH /api/admin/users/:id/block
- POST /api/admin/communities
- Additional planned endpoints: PATCH and DELETE /api/admin/communities/:id, DELETE /api/admin/posts/:id, PATCH /api/auth/profile, PATCH /api/auth/password (finalize contracts during backend development).
- Stretch: POST /api/bookmarks/:postId, GET /api/bookmarks, POST /api/reports, GET /api/admin/reports, PATCH /api/admin/reports/:id

## 8. Security and implementation decisions
Use JWT bearer authentication for the MVP with a short-lived token kept in React memory; reload may require login. Do not store passwords or secrets in client code. Hash passwords using bcryptjs. Validate inputs and ObjectIds, check blocked status on protected requests, enforce ownership and admin permissions on the server. Restrict CORS to the configured client origin. Use environment variables, .gitignore, and a safe .env.example. Never commit actual credentials. Delete associated comments and optional bookmarks/reports when deleting posts. Check membership before posting. Seed admin and default communities securely. Production session persistence, rate limiting and stronger moderation are follow-up work.

## 9. Current folder structure and implementation inventory
Paths below reflect files created or code supplied during guidance, not a fresh inspection of the local repository.
```text
campusbuzz/
  client/
    src/
      assets/
      components/
        common/ (Button, Input, Loader, EmptyState placeholders)
        layout/ (Navbar, Sidebar, RightSidebar, StudentLayout,
                 AdminSidebar, AdminNavbar, AdminLayout)
        posts/ (PostCard, CommentSection, CreatePostModal, CreatePost placeholder)
        communities/CommunityCard.jsx
        admin/ (StatCard, ActivityChart, CommunityModal)
      pages/
        auth/ (Login, Register)
        student/ (Home, Communities, CommunityDetails, PostDetails,
                  CreatePost, Profile, Settings)
        admin/ (Dashboard, ManageStudents, ManagePosts, ManageCommunities, Settings)
      data/ (mockPosts.js, mockCommunities.js, mockComments.js, mockStudents.js)
      context/AuthContext.jsx (placeholder)
      lib/axios.js (placeholder)
      lib/confirmAction.js
      App.jsx
      main.jsx
      index.css
    vite.config.js
    package.json
  server/
    config/db.js
    controllers/ (authController, postController, communityController,
                  commentController, adminController).js
    models/ (User, Community, Post, Comment).js
    routes/ (authRoutes, postRoutes, communityRoutes, adminRoutes).js
    middleware/authMiddleware.js
    server.js
    .env (local only)
    .env.example
    package.json
  PROJECT_CONTEXT.md
  README.md (planned)
  .gitignore
```
Client dependencies installed or instructed: react-router-dom, axios, lucide-react, react-hot-toast, tailwindcss, @tailwindcss/vite, recharts, sweetalert2. Exact versions not verified. Vite plugins react() and tailwindcss(). BrowserRouter is in main.jsx, not App.jsx. App uses nested layouts, Toaster, and renders CreatePostModal over Home for /create-post. AdminSettings imported separately from student Settings. No AdminPlaceholder needed now.
Server dependencies prepared: express, mongoose, dotenv, cors, jsonwebtoken, bcryptjs, nodemon (dev). package.json type module, start: node server.js, dev: nodemon server.js. All server implementation files remain placeholders until next phase.
Local environment configuration: PORT=5000, MONGO_URI=mongodb://127.0.0.1:27017/campusbuzz, CLIENT_URL=http://localhost:5173, NODE_ENV=development, JWT_SECRET set locally to a strong random secret. Never include actual secrets here. Verify local MongoDB service is running. Root gitignore excludes node_modules, .env and .env.* except .env.example, dist/build/logs.

## 10. Updated development roadmap
- [x] Phase 1: initialize client/server, dependencies and Tailwind (setup confirmed).
- [x] Phase 2: login/register UI code provided.
- [x] Phase 3: student and admin mock frontend code provided, including settings, SweetAlert2 and final green theme. Local tests pending.
- [ ] Phase 4: backend development (5–6h). Express/db 20m; models 40m; auth 60m; middleware 30m; communities 45m; posts/votes 60m; comments 30m; admin APIs 45m; Postman 30m. These add up to 6h.
- [ ] Phase 5: frontend integration (3–4h). Axios, AuthContext, protected routes, real data, settings, dynamic communities and shared state. Includes admin integration (formerly Phase 6).
- [ ] Phase 6: admin API/UI integration, included in Phase 5 estimate.
- [ ] Phase 7: testing and bug fixes (1–2h), README and deployment (1h).
- [ ] Phase 8: interview review and stretch features.
Day 1: backend and API tests. Day 2: integration, testing, deployment. Estimates are not guarantees.

## 11. Testing checklist
- [ ] Register/login and invalid credentials.
- [ ] Unauthenticated API calls rejected.
- [ ] Student cannot access admin APIs.
- [ ] Blocked student cannot perform protected actions.
- [ ] Join community and create/view/delete own post.
- [ ] Cannot delete another student's post.
- [ ] Vote toggle/switch without duplicates.
- [ ] Create and display comments.
- [ ] Admin can moderate posts and manage communities.
- [ ] Mobile layout and loading/error/empty states.

## 12. Mentoring workflow
One file or component at a time. Specify frontend/backend, exact path, commands and complete code. Explain briefly. Wait for NEXT. Provide 3–5 interview questions with short answers after major features. Do not autonomously edit the user's local project. Use mock data before backend integration. Avoid unnecessary abstractions. Do not claim unverified features are complete.

## 13. Handoff log and known limitations
- Last confirmed milestone: initial setup and frontend build; subsequent UI code supplied through Admin Settings and final green theme, not independently tested locally.
- Login/register only validate forms; no actual authentication. Admin routes are public for preview. Logout only navigates to login. Settings use hardcoded identities, temporary profile changes and password validation only. Email read-only. Permissions display is informational.
- Mock data: mockPosts (id, community, communitySlug, author, time, createdAt, title, content, numeric upvotes/downvotes/comments); mockComments (id, postId, author, content, time); mockCommunities (id slug, name, description, numeric members, icon component, color, background, isJoined); mockStudents (id, name, username, email, joinedAt, isBlocked). Backend uses ObjectIds and references instead; map responses appropriately.
- Mock mutations reset on reload. Votes are local to PostCard and may reset on navigation; feed ranking uses original mock scores. Comment counts may differ between feed and details. Community membership is local to Communities page and not shared. CreatePost uses hardcoded author and community options, no membership check. Replace with real state and API data.
- Community admin create/edit/delete implemented in mock UI. Slug remains fixed after rename. Deletion cascades to posts and comments after confirmation. New community uses default MessagesSquare icon. Student Sidebar, RightSidebar, Home filters and CreatePost options still hardcoded; replace with dynamic community data and use stable IDs rather than name-derived slugs. Dashboard weekly chart uses sample data; replace with real counts or clearly label sample.
- Admin student block/unblock only changes mock data. Admin post view opens student layout. Post and community deletions remove related mock records. Real server authorization and cascading deletion required.
- Known unresolved report: /communities/coding was not working; user moved on without confirming fix. Verify both community route aliases and links during testing. Trending mock links may not match real posts. Popular/Saved links currently lack dedicated pages; implement only if in scope or remove/redirect appropriately. Notifications are placeholders.
- Modal focus trapping/restoration incomplete; CreatePost modal always uses Home background and closes to Home. Check keyboard behavior. Old hardcoded colors may remain after dark green theme migration. Do not blindly replace white text or semantic colors.
- No local verification of later frontend changes. Run npm run build in client and test core routes before claiming completion.

## 14. Resume tomorrow — exact next action
Phase 4 Step 1: configure server/config/db.js and server/server.js. Verify server package scripts and environment variable names, connect local MongoDB, configure Express JSON and CORS, add a simple health endpoint, start with npm run dev and test it. Do not implement all backend files at once. Then proceed to User model after NEXT.

Resume prompt:
> Read PROJECT_CONTEXT.md. Continue CampusBuzz Phase 4 Step 1: Express server and MongoDB connection. Frontend mock code has been provided; final theme is Dark Charcoal + Emerald Green. Give exact commands, filenames and complete code with short explanations and interview questions. Guide me one step at a time; wait for NEXT. Do not use an autonomous coding agent. Do not repeat frontend setup.

When handing off, regenerate this complete file, retaining requirements and updating progress, decisions, known errors and next action. Never include secrets. Replace the old copy in ChatGPT Project files with the updated version.
