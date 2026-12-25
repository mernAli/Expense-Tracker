# Expense Tracker

Mobile-first expense tracking web app built on the MERN stack. Log daily expenses by category and view a monthly report with charts. Users sign in with email and password, verified by OTP.

## Tech Stack
- **Client:** React (Vite), Tailwind CSS
- **Server:** Node.js, Express, Mongoose
- **Database:** MongoDB Atlas
- **Email:** Brevo SMTP (Nodemailer)

## Folder Structure
```
expense-tracker/
├── client/   # React app
└── server/   # Express API
    └── src/  # config, controllers, middleware, models, routes, services, utils, validators
```

## Getting Started

### 1. Server
```bash
cd server
npm install
cp .env.example .env    # then fill in MONGO_URI
npm run dev
```
Check it: http://localhost:5000/api/health

### 2. Client
```bash
cd client
npm install
npm run dev
```
Open http://localhost:5173

## Environment Variables (`server/.env`)
| Variable | Purpose |
|---|---|
| `PORT` | API port (default 5000) |
| `CLIENT_URL` | Allowed frontend origin for CORS |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET`, `JWT_REFRESH_SECRET` | Token signing (two different random values) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Brevo SMTP login |
| `EMAIL_FROM` | Sender address verified in Brevo |

Generate a secret (run twice, once per JWT variable):
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
Never commit `.env`.

In development, every OTP is also printed in the server terminal, so you can test without email.

## Auth API (`/api/auth`)
| Method | Route | Body | Purpose |
|---|---|---|---|
| POST | `/register` | name, email, password | Create account, email an OTP |
| POST | `/verify-otp` | email, otp | Verify account and log in |
| POST | `/resend-otp` | email | Send a new verification OTP |
| POST | `/login` | email, password | Log in (verified accounts only) |
| POST | `/refresh` | (cookie) | Get a new access token |
| POST | `/logout` | none | Clear refresh cookie |
| POST | `/forgot-password` | email | Email a reset OTP |
| POST | `/reset-password` | email, otp, newPassword | Set a new password |
| GET | `/me` | Bearer token | Current user |

Security: passwords hashed with bcrypt, OTPs hashed and expire in 10 minutes with 5 attempts, access token 15 min, refresh token in an httpOnly cookie, rate limiting on auth routes.

## Roadmap
1. Project setup (done)
2. Auth backend (current)
3. Auth screens
4. Expenses and categories
5. Monthly report
6. PWA and deployment
