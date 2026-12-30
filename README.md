
# DevBlog – Developer Blogging Platform

A full-stack MERN blogging platform inspired by Hashnode, designed for developers to write, publish, discover and interact with technical articles.

## Features

- User registration and login with JWT authentication
- Create, edit and delete blog posts
- Publish articles or save them as drafts
- Markdown editor with syntax highlighting
- Search and filter articles by tags
- User profiles and author pages
- Like and unlike articles
- Comment management
- Reading time and word count
- Article view counts
- Reading progress indicator
- Responsive navigation

## Technology Stack

### Frontend
- React.js
- Vite
- React Router
- Axios
- React Markdown
- React Syntax Highlighter
- CSS3

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs

## Project Structure

```text
hashnode-platform/
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── utils/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   └── server.js
│
└── README.md
```

## Installation

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd hashnode-platform
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

### 4. Start the backend

```bash
npm run dev
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
npm run dev
```

## Local Development URLs

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Security

- Password hashing using bcryptjs
- JWT-based authentication
- Protected API routes
- Environment variables for sensitive configuration

## Future Improvements

- Social sharing
- Related articles
- Reading history
- Notifications
- Deployment

## Author

Developed as a Full Stack Development project.
