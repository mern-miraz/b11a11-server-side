# 📚 CourseNest — Server Side

A RESTful API backend for **CourseNest**, a Course Management System built with Node.js, Express, and MongoDB. Handles authentication, course data, and protected routes using JWT.

## 🔗 Live API

> Deployed on [Vercel](https://vercel.com)

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Runtime environment |
| Express.js v5 | Web framework |
| MongoDB | Database |
| JSON Web Token (JWT) | Authentication |
| dotenv | Environment variable management |
| CORS | Cross-Origin Resource Sharing |
| Vercel | Deployment |

---

## 📁 Project Structure

```
b11a11-server-side/
├── middleware/         # Custom middleware (e.g., JWT verification)
├── routes/             # API route handlers
├── index.js            # Entry point
├── .env.example        # Environment variable template
├── vercel.json         # Vercel deployment config
└── package.json
```

---

## ⚙️ Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB Atlas account (or local MongoDB)
- npm

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/mern-miraz/b11a11-server-side.git
cd b11a11-server-side
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```env
DB_USER=your_mongodb_username
DB_PASS=your_mongodb_password
JWT_SECRET=your_jwt_secret_key_here
PORT=3000
```

4. **Run the development server**

```bash
npm run dev
```

The server will start at `http://localhost:3000`

---

## 🚀 Available Scripts

| Command | Description |
|---|---|
| `npm start` | Start the production server |
| `npm run dev` | Start with nodemon (auto-restart on changes) |

---

## 🔐 Authentication

This API uses **JWT (JSON Web Token)** for authentication. Protected routes require a valid token in the `Authorization` header:

```
Authorization: Bearer <your_token>
```

---

## 🌐 Deployment

This project is configured for **Vercel** deployment via `vercel.json`.

To deploy:

```bash
npm install -g vercel
vercel --prod
```

Make sure to add your environment variables (`DB_USER`, `DB_PASS`, `JWT_SECRET`) in the Vercel project settings.

---

## 📄 License

This project is licensed under the **ISC License**.

---

## 👤 Author

**mern-miraz**
- GitHub: [@mern-miraz](https://github.com/mern-miraz)
