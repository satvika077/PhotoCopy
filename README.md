# QuickPrint 🖨️

A smart online printing and Xerox booking platform for college students and printing shop owners. Customers upload documents, customize print options, choose a nearby shop, pay online, and track their order in real time. Shop owners manage orders live from their dashboard.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router v6, Tailwind CSS, Lucide React, Recharts, Leaflet |
| Backend | Node.js, Express.js (MVC) |
| Database | Firebase Firestore |
| Auth | Firebase Authentication (Email/Password + Google) |
| Storage | Firebase Storage |
| Realtime | Firestore `onSnapshot` listeners |
| Payments | Razorpay |

---

## Project Structure

```
quickprint/
├── client/           # React/Vite frontend
├── server/           # Node.js/Express backend
├── firebase/         # Firestore rules, Storage rules, seed script
├── .env.example      # Environment variable template
└── README.md
```

---

## Prerequisites

- Node.js >= 18.x
- npm >= 9.x
- A Firebase project (Firestore, Auth, Storage enabled)
- A Razorpay account (test keys are fine for development)

---

## Setup Guide

### 1. Clone & Install

```bash
git clone https://github.com/your-org/quickprint.git
cd quickprint

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure Environment Variables

```bash
# From the project root
cp .env.example .env
```

Open `.env` and fill in:

#### Firebase (Admin SDK — for server)
1. Go to Firebase Console → Project Settings → Service Accounts
2. Click **Generate new private key** → download the JSON
3. Copy `project_id` → `FIREBASE_PROJECT_ID`
4. Copy `client_email` → `FIREBASE_CLIENT_EMAIL`
5. Copy `private_key` → `FIREBASE_PRIVATE_KEY` (keep the quotes and `\n` newlines)

#### Firebase (Web SDK — for client, VITE_ prefixed)
1. Go to Firebase Console → Project Settings → Your apps → Web app
2. Copy the config object values into the `VITE_FIREBASE_*` variables

#### Razorpay
1. Log in to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Settings → API Keys → Generate Test Key
3. Copy Key ID → `RAZORPAY_KEY_ID` and `VITE_RAZORPAY_KEY_ID`
4. Copy Key Secret → `RAZORPAY_KEY_SECRET`

### 3. Firebase Setup

```bash
# Install Firebase CLI globally if needed
npm install -g firebase-tools
firebase login

# Deploy Firestore & Storage rules
firebase deploy --only firestore:rules,storage
```

#### Seed the database (optional but recommended for development)

```bash
cd firebase
node seed.js
```

### 4. Run the Application

Open **two terminals**:

**Terminal 1 — Backend server:**
```bash
cd server
npm run dev
# Server starts on http://localhost:5000
```

**Terminal 2 — Frontend client:**
```bash
cd client
npm run dev
# Client starts on http://localhost:5173
```

---

## API Endpoints

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/verify-token` | Verify Firebase ID token |
| GET | `/api/shops` | List all shops |
| GET | `/api/shops/:id` | Get shop details |
| POST | `/api/shops` | Create shop (shop owner) |
| PUT | `/api/shops/:id` | Update shop config |
| POST | `/api/orders` | Create order |
| GET | `/api/orders/:id` | Get order by ID |
| GET | `/api/orders/user/:uid` | Orders for a customer |
| GET | `/api/orders/shop/:shopId` | Orders for a shop |
| PATCH | `/api/orders/:id/status` | Update order status |
| POST | `/api/payments/create-order` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify payment signature |
| GET | `/api/analytics/shop/:shopId` | Shop analytics |

---

## User Roles

| Role | Access |
|---|---|
| `customer` | Upload docs, browse shops, place/track orders |
| `shop_owner` | Manage shop, accept/fulfill orders, view analytics |

---

## Firestore Collections

| Collection | Purpose |
|---|---|
| `users` | User profiles and roles |
| `shops` | Shop details, hours, status |
| `pricing` | Per-shop pricing matrix |
| `orders` | Order documents with full history |
| `notifications` | Per-user notification feed |
| `reviews` | Customer reviews for shops |

---

## Environment Notes

- Never commit your `.env` file. It's already in `.gitignore`.
- The `FIREBASE_PRIVATE_KEY` must retain its `\n` newline characters inside quotes.
- Razorpay test keys start with `rzp_test_`. Switch to live keys for production.
