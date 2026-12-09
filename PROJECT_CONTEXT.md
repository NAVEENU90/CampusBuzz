# CampusBuzz — Project Context

## 1. Overview
CampusBuzz is a Reddit-inspired community platform for students of a single college. Students join communities, publish posts, discuss topics, vote and comment. Administrators manage communities, students and inappropriate content.

Goal: build a portfolio-ready MERN MVP in one day (approximately 8–10 hours; stretch features may require additional time).

## 2. Current status
- Planning: initial blueprint prepared.
- Implementation: not yet confirmed started.
- Completed files: none confirmed.
- Installed dependencies: none confirmed.
- Known errors: none reported for this project.
- Next step: initialize the client and server folders, configure React/Vite and Tailwind v4, and verify the frontend runs.

## 3. Stack
- Client: React, Vite, JavaScript, Tailwind CSS v4, React Router DOM, Axios, Lucide React, React Hot Toast, Auth Context.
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

### Stretch features (only after core MVP)
Image posts, bookmarks, report submission/review, announcements, profile editing, search, polished trending sidebar.

### Version 2
Nested comments, karma, student email verification, anonymous posts, chat, notifications, user-created communities, advanced ranking.

## 5. UI
Dark charcoal #0F0F12, cards #18181D, purple #8B5CF6, text #F5F5F5, borders #2A2A32; Inter font. Responsive three-column layout: left navigation, center feed, right trending communities. Mobile collapsible sidebar. Consistent cards, spacing, empty/loading/error states. Tailwind v4 via @tailwindcss/vite and @import "tailwindcss"; avoid conflicting global resets.

Default communities: General, Coding, Academics, Placements, Memes, Events, Sports, Announcements. Announcements may be admin-only when implemented.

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
Client: /login, /register, /, /communities, /communities/:id, /posts/:id, /create-post, /profile, /admin, /admin/students, /admin/posts, /admin/communities. Stretch: /bookmarks, /admin/reports.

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
- Stretch: POST /api/bookmarks/:postId, GET /api/bookmarks, POST /api/reports, GET /api/admin/reports, PATCH /api/admin/reports/:id

## 8. Security and implementation decisions
Use JWT bearer authentication for the MVP with a short-lived token kept in React memory; reload may require login. Do not store passwords or secrets in client code. Hash passwords using bcryptjs. Validate inputs and ObjectIds, check blocked status on protected requests, enforce ownership and admin permissions on the server. Restrict CORS to the configured client origin. Use environment variables, .gitignore, and a safe .env.example. Never commit actual credentials. Delete associated comments and optional bookmarks/reports when deleting posts. Check membership before posting. Seed admin and default communities securely. Production session persistence, rate limiting and stronger moderation are follow-up work.

## 9. Planned folder structure
```text
campusbuzz/
  client/
    src/
      assets/
      components/
        common/
        layout/ (Navbar, Sidebar, RightSidebar, StudentLayout)
        posts/ (PostCard, CreatePost, CommentSection)
        admin/
      pages/
        auth/ (Login, Register)
        student/ (Home, Communities, CommunityDetails, PostDetails, CreatePost, Profile)
        admin/ (Dashboard, ManageStudents, ManagePosts, ManageCommunities)
      context/AuthContext.jsx
      lib/axios.js
      App.jsx
      main.jsx
      index.css
    package.json
  server/
    config/db.js
    controllers/
    models/
    routes/
    middleware/authMiddleware.js
    server.js
    .env.example
    package.json
  PROJECT_CONTEXT.md
  README.md
  .gitignore
```
Create files only when needed; this is a target structure, not a list of existing files.

## 10. Development roadmap
- [ ] Phase 1 (30 min): initialize client/server, install required dependencies, configure Tailwind.
- [ ] Phase 2 (45 min): login/register UI.
- [ ] Phase 3 (2 hr): student layout, mock feed, community pages, post details and creation UI.
- [ ] Phase 4 (2 hr): Express, database, models, authentication, communities, posts, votes, comments.
- [ ] Phase 5 (1.5 hr): connect Axios, auth context, protected routes and student pages.
- [ ] Phase 6 (1 hr): admin dashboard, student/post/community management.
- [ ] Phase 7 (1 hr): test, README, deployment if time permits.
- [ ] Phase 8: interview review and stretch features after MVP.

Time estimates are targets, not guarantees. Prioritize a working core over extra UI and deployment.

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

## 13. Handoff log (update after each stage)
- Last confirmed completed step: planning only.
- Files created/modified: none confirmed.
- Dependencies and versions: record after installation.
- Decisions changed: none confirmed.
- Errors and fixes: none reported.
- Next exact action: Phase 1 — project initialization.

When handing off, regenerate this complete file, retaining existing requirements and updating the actual progress, file paths, decisions, errors and next step. Never include secrets. Replace the old copy in ChatGPT Project files with the updated version.
