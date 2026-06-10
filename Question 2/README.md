# PageTurner Inc. — Library Management System

A Node.js + Express + MongoDB REST API backend with JWT authentication and role-based access control.

---

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Auth**: JWT (jsonwebtoken + bcryptjs)
- **Validation**: express-validator

---

## Project Structure

```
library-management-system/
├── config/
│   └── db.js               # MongoDB connection
├── controllers/
│   ├── authController.js   # Login, register, profile
│   ├── bookController.js   # Book CRUD
│   ├── borrowController.js # Borrow, return, renew
│   └── memberController.js # Member management
├── middleware/
│   ├── auth.js             # JWT protect + role authorize
│   └── validate.js         # express-validator error handler
├── models/
│   ├── User.js             # User schema (member/librarian/admin)
│   ├── Book.js             # Book schema
│   └── Borrow.js           # Borrow record schema
├── routes/
│   ├── authRoutes.js
│   ├── bookRoutes.js
│   ├── catalogRoutes.js
│   ├── borrowRoutes.js
│   └── memberRoutes.js
├── seed/
│   └── seed.js             # Pre-seeds admin & librarian accounts
├── .env.example
├── package.json
└── server.js               # Entry point (port 5000)
```

---

## Setup & Installation

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env` with your MongoDB URI and a strong JWT secret:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/library_management
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

### 3. Seed the database
```bash
npm run seed
```
This creates the required accounts:

| Role      | Email                    | Password    |
|-----------|--------------------------|-------------|
| Admin     | admin@library.com        | Admin@1234  |
| Librarian | librarian@library.com    | Lib@1234    |

It also inserts 5 sample books for testing.

### 4. Start the server
```bash
npm start          # production
npm run dev        # development (nodemon)
```
Server runs on **http://localhost:5000**

---

## API Endpoints

### Authentication (All users)
| Method | Endpoint             | Description            | Auth |
|--------|----------------------|------------------------|------|
| POST   | /api/auth/register   | Register as member     | No   |
| POST   | /api/auth/login      | Login (all roles)      | No   |
| GET    | /api/auth/profile    | Get own profile        | Yes  |
| PATCH  | /api/auth/profile    | Update own profile     | Yes  |

### Books (All authenticated users)
| Method | Endpoint    | Description         |
|--------|-------------|---------------------|
| GET    | /api/books  | Search/list books   |

Query params: `?search=gatsby&genre=fiction&page=1&limit=10`

### Catalog (Librarian + Admin)
| Method | Endpoint          | Description         |
|--------|-------------------|---------------------|
| POST   | /api/catalog      | Add a new book      |
| PATCH  | /api/catalog/:id  | Update book details |
| DELETE | /api/catalog/:id  | Delete a book (Admin only) |

### Borrowing
| Method | Endpoint               | Role              | Description           |
|--------|------------------------|-------------------|-----------------------|
| POST   | /api/borrow            | Member            | Borrow a book         |
| GET    | /api/borrow            | Member/Librarian  | View borrow history   |
| PATCH  | /api/borrow/:id/return | Member/Librarian  | Return a book         |
| PATCH  | /api/borrow/:id/renew  | Member            | Renew a borrow        |
| GET    | /api/borrow/overdue    | Librarian/Admin   | View overdue borrows  |

### Members (Librarian + Admin)
| Method | Endpoint                  | Role    | Description            |
|--------|---------------------------|---------|------------------------|
| GET    | /api/members              | Lib/Admin | View all members     |
| PATCH  | /api/members/:id/status   | Admin   | Suspend/activate member |

---

## Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```
Obtain a token by calling `POST /api/auth/login`.

---

## Key Business Rules
- Members can borrow up to 1 copy of each book at a time
- Default borrow period: **14 days**; renewal extends by **7 days**
- Maximum **2 renewals** per borrow
- Suspended members cannot log in
- Only admins can delete books or change member status
