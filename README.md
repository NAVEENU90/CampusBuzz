# CampusBuzz — Student Community Platform

CampusBuzz is a full-stack, Reddit-inspired student community platform designed to help college students connect, share ideas, discuss academic topics and participate in campus communities.

Built using the MERN stack, CampusBuzz provides a modern community experience with secure authentication, role-based access control, discussion forums and an administrative moderation system.

## Features

### Student Features

- User registration and login
- JWT-based authentication
- Explore and join communities
- Create and delete discussion posts
- Upvote and downvote posts
- Comment on discussions
- Sort posts by newest and most popular
- Search posts and communities
- View trending discussions
- Discover popular communities
- Edit personal profile
- Change account password
- Responsive dashboard
- Dark-themed user interface

### Admin Features

- Administrative dashboard with database statistics
- Manage registered students
- Block and unblock student accounts
- Monitor and delete posts
- Create, edit and delete communities
- Search and filter students and posts
- Role-based authorization

## Technology Stack

| Frontend        | Backend    | Database      |
| --------------- | ---------- | ------------- |
| React.js        | Node.js    | MongoDB       |
| Vite            | Express.js | Mongoose      |
| Tailwind CSS v4 | JWT        | MongoDB Atlas |
| React Router    | bcryptjs   |               |
| Axios           | dotenv     |               |
| Lucide React    | CORS       |               |
| React Hot Toast |            |               |

## System Architecture

```text
React Frontend
      |
      | REST API / Axios
      |
Express.js Backend
      |
      | Mongoose ODM
      |
MongoDB Database
```

The frontend communicates with the Express backend through REST APIs. Authentication is handled using JSON Web Tokens, while MongoDB stores users, communities, posts and comments.

## Database Models

| Model     | Description                                |
| --------- | ------------------------------------------ |
| User      | Student and administrator accounts         |
| Community | Discussion communities and memberships     |
| Post      | Student discussions, upvotes and downvotes |
| Comment   | Comments associated with posts             |

## Project Structure

```text
CampusBuzz/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   │   └── seed.js
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB or MongoDB Atlas
- Git

### 1. Clone the repository

```bash
git clone https://github.com/NAVEENU90/CampusBuzz.git
cd CampusBuzz
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the server directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend server.

```bash
npm run dev
```

### 3. Configure the frontend

Open a separate terminal.

```bash
cd client
npm install
```

Create a `.env` file inside the client directory.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend.

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### 4. Configure an administrator

Register a local account and update its role to `admin` in MongoDB using an authorized database management interface.

Public registration creates student accounts only.

### 5. Populate demo data (Optional)

The project includes a database seed script for development and testing.

After configuring an administrator account, run:

```bash
cd server
npm run seed
```

The script prepares fictional student accounts, communities, posts, comments and votes without deleting existing records.

Do not use the development seed credentials in production.

## API Endpoints

### Authentication

| Method | Endpoint           | Description            |
| ------ | ------------------ | ---------------------- |
| POST   | /api/auth/register | Register a student     |
| POST   | /api/auth/login    | Login                  |
| GET    | /api/auth/me       | Get authenticated user |

### Communities

| Method | Endpoint                  | Description             |
| ------ | ------------------------- | ----------------------- |
| GET    | /api/communities          | Get communities         |
| GET    | /api/communities/:id      | Get community details   |
| POST   | /api/communities/:id/join | Join or leave community |

### Posts and Comments

| Method | Endpoint                | Description      |
| ------ | ----------------------- | ---------------- |
| GET    | /api/posts              | Get posts        |
| POST   | /api/posts              | Create post      |
| GET    | /api/posts/:id          | Get post details |
| DELETE | /api/posts/:id          | Delete post      |
| PATCH  | /api/posts/:id/vote     | Vote on post     |
| GET    | /api/posts/:id/comments | Get comments     |
| POST   | /api/posts/:id/comments | Add comment      |

### Profile and Search

| Method | Endpoint              | Description                  |
| ------ | --------------------- | ---------------------------- |
| PATCH  | /api/profile          | Update profile               |
| PATCH  | /api/profile/password | Change password              |
| GET    | /api/search?q=keyword | Search posts and communities |

### Administration

| Method | Endpoint                   | Description           |
| ------ | -------------------------- | --------------------- |
| GET    | /api/admin/stats           | Dashboard statistics  |
| GET    | /api/admin/users           | Get users             |
| PATCH  | /api/admin/users/:id/block | Block or unblock user |
| GET    | /api/admin/posts           | Get all posts         |
| DELETE | /api/admin/posts/:id       | Delete post           |
| POST   | /api/admin/communities     | Create community      |
| PATCH  | /api/admin/communities/:id | Update community      |
| DELETE | /api/admin/communities/:id | Delete community      |

## Security Features

- Password hashing using bcryptjs
- JWT authentication
- Role-based access control
- Protected frontend routes
- Backend authentication and authorization middleware
- Input validation
- Environment variable management
- Post ownership verification
- Blocked account restrictions

## Technical Concepts Implemented

- MERN stack architecture
- RESTful API development
- MVC-inspired backend architecture
- React Context API
- React Hooks
- MongoDB document relationships
- Mongoose population
- Search debouncing
- Request cancellation using AbortController
- Pagination
- Atomic voting updates
- Cascade deletion
- Database seeding
- Responsive web design

## Future Enhancements

- Real-time notifications
- Persistent authentication
- Email verification
- Forgot password functionality
- Nested comment replies
- Saved posts
- Mobile search
- Direct messaging
- Cloud-based image uploads
- Community moderators

## Deployment

| Service | Platform |
|---------|----------|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Version Control | GitHub |

## Author

**Naveen U.**

MERN Stack Developer

GitHub: [NAVEENU90](https://github.com/NAVEENU90)

---

## Live Demo

- [CampusBuzz Website](https://campus-buzz-ruby.vercel.app)
- [Backend API](https://campusbuzz-api-2u5p.onrender.com/api/health)
- [GitHub Repository](https://github.com/NAVEENU90/CampusBuzz)

> The backend is hosted on Render and may experience
> a cold start after periods of inactivity.

CampusBuzz — Connect. Discuss. Belong.
