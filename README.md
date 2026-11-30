<div align="center">

# 🌿 Origin

**Book flights and hotels in one place.**

A full-stack travel platform built with React, Express, Prisma, Neon, Duffel and Stripe.

</div>

---

## 📖 About

**Origin** lets logged-in users search and book **flights** (via the [Duffel API](https://duffel.com)) and **hotel rooms** (from Origin's own database), and pay once through **Stripe**. Hotel staff get a separate **portal** to see which rooms are booked and until when.

<!-- Replace with real screenshots once the UI exists:
<p align="center">
  <img src="docs/screenshots/home.png" width="48%" />
  <img src="docs/screenshots/portal.png" width="48%" />
</p>
-->

## ✨ Features

**Travelers**
- 🔐 Register and log in (booking is blocked until logged in)
- ✈️ Search flights through Duffel (one-way and round trip)
- 🏨 Browse hotels and see available rooms for chosen dates
- 🧾 Book a hotel, a flight, or both in one checkout
- 💳 Pay securely with Stripe Checkout
- 🧳 "My Trips" page with all flights and hotel stays
- 🚫 Rooms already booked for overlapping dates cannot be booked again

**Hotel staff**
- 🏢 Separate portal (role `HOTEL_ADMIN`)
- 🛏️ Every room shown as **Free** or **Booked**, with the due (check-out) date
- 📅 Reservations for their own hotel, filterable by date

## 🧰 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, Vite, React Router, TanStack Query, Tailwind CSS |
| Backend | Node.js, Express.js (TypeScript recommended) |
| Validation | Zod (shared schemas for API and forms) |
| ORM | Prisma |
| Database | Neon (serverless PostgreSQL) |
| Flights | Duffel API |
| Payments | Stripe Checkout + webhooks |

## 🏗️ Architecture

```mermaid
flowchart LR
    U[Browser<br/>React SPA] -- "HTTPS + JSON<br/>httpOnly cookie" --> API[Express API<br/>helmet, CORS, rate limit<br/>JWT auth, Zod]
    API --> P[Prisma ORM]
    P --> DB[(Neon PostgreSQL)]
    API <--> D[Duffel API<br/>flights]
    API <--> S[Stripe<br/>Checkout + webhooks]
```

- The React app only talks to the Express API.
- Express is the only component that touches the database, Duffel, and Stripe.
- All secrets live on the server and never reach the browser.

## 🗄️ Database

```mermaid
erDiagram
    USER ||--o{ BOOKING : makes
    HOTEL ||--o{ ROOM : has
    HOTEL |o--o{ USER : "staffed by"
    BOOKING ||--o{ HOTEL_RESERVATION : includes
    BOOKING ||--o{ FLIGHT_BOOKING : includes
    BOOKING ||--o| PAYMENT : "paid by"
    ROOM ||--o{ HOTEL_RESERVATION : "reserved in"
```

| Table | Purpose |
|-------|---------|
| `User` | username, email, phone, passwordHash, role (`USER` / `HOTEL_ADMIN`), optional `managedHotelId` |
| `Hotel` | name, description, location |
| `Room` | one row per physical room: roomNumber, type, pricePerNight, capacity |
| `Booking` | parent record for a purchase: user, status, total |
| `HotelReservation` | a room for a date range, with status and hold expiry |
| `FlightBooking` | snapshot of a Duffel booking: route, dates, trip type, order ID, passengers |
| `Payment` | Stripe session and payment intent IDs, amount, status |

> [!NOTE]
> Room availability is **not stored as a column**. It is derived from `HotelReservation` date ranges. Amounts are stored as integers in cents. Stay ranges are `[checkIn, checkOut)`, so a guest leaving on the 10th does not block someone arriving on the 10th.

### Double-booking protection

A PostgreSQL exclusion constraint makes the database reject overlapping stays for the same room while a reservation is `PENDING` or `CONFIRMED`:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "HotelReservation"
  ADD CONSTRAINT no_overlapping_stays
  EXCLUDE USING gist (
    "roomId" WITH =,
    daterange("checkIn", "checkOut", '[)') WITH &&
  ) WHERE (status IN ('PENDING','CONFIRMED'));
```

Add it as a custom migration:

```bash
npx prisma migrate dev --create-only --name no_overlapping_stays
# paste the SQL above into the generated migration file, then:
npx prisma migrate dev
```

A failed insert returns **409 Room not available**.

### Room status in the hotel portal

A room is **Booked** if a `CONFIRMED` reservation exists where `checkIn <= today < checkOut`, and its due date is that reservation's `checkOut`. Otherwise it is **Free**.

## 💳 Booking and Payment Flow

**Reserve first, pay second, confirm on webhook.**

```mermaid
sequenceDiagram
    actor U as User
    participant C as React
    participant A as Express API
    participant D as Neon DB
    participant S as Stripe
    participant F as Duffel

    U->>C: Pick flight / room, click Pay
    C->>A: POST /api/bookings/checkout
    A->>F: Re-fetch offer (real price)
    A->>D: Create PENDING booking + 30 min room hold
    A->>S: Create Checkout Session
    A-->>C: Session URL
    C->>S: Redirect to pay
    S->>A: Webhook: checkout.session.completed
    A->>D: Mark payment SUCCEEDED, stay CONFIRMED
    A->>F: Create flight order
    alt Duffel order fails
        A->>S: Refund
        A->>D: Booking FAILED, release room
    end
    C->>A: Poll GET /api/bookings/:id
    A-->>C: CONFIRMED
```

> [!IMPORTANT]
> Prices are always re-checked on the server. Browser-sent prices are never trusted. Duffel offers expire quickly, so create the Duffel order as soon as the webhook arrives.

> [!TIP]
> In Duffel test mode, orders are paid from a test balance, so you can build the whole flow without real money.

## 📁 Project Structure

```
origin/
├── client/                      React + Vite
│   └── src/
│       ├── api/                 API client (credentials: "include")
│       ├── components/          Navbar, ProtectedRoute, RoomCard, FlightCard
│       ├── pages/               Home, Hotels, HotelDetail, Flights, Login,
│       │                        Register, Checkout, Trips, Portal
│       ├── hooks/               useAuth, useBookings
│       └── schemas/             Zod schemas
│
├── server/                      Express
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/          includes no_overlapping_stays SQL
│   │   └── seed.ts              Origin Hotel, rooms 101-110, a hotel admin
│   └── src/
│       ├── app.ts, server.ts
│       ├── config/env.ts        Zod-validated environment variables
│       ├── middleware/          auth, role, validate, errorHandler, rateLimit
│       ├── modules/             auth, hotels, flights, bookings, portal, webhooks
│       └── lib/                 prisma.ts, stripe.ts, duffel.ts
│
├── .env.example files
├── .gitignore
├── LICENSE
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- A [Neon](https://neon.tech) project (free tier works)
- A [Duffel](https://duffel.com) account with a **test** access token
- A [Stripe](https://stripe.com) account in test mode and the [Stripe CLI](https://stripe.com/docs/stripe-cli)

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/origin.git
cd origin

cd server && npm install
cd ../client && npm install
```

### 2. Configure environment

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in the values (see [Environment Variables](#-environment-variables)).

### 3. Set up the database

```bash
cd server
npx prisma migrate dev      # creates tables, including the overlap constraint
npx prisma db seed          # Origin Hotel, rooms 101-110, hotel admin account
npx prisma studio           # optional: inspect the data
```

### 4. Run

Use three terminals:

```bash
# 1. API  -> http://localhost:4000
cd server && npm run dev

# 2. React app -> http://localhost:5173
cd client && npm run dev

# 3. Forward Stripe webhooks to your local API
stripe listen --forward-to localhost:4000/api/webhooks/stripe
```

`stripe listen` prints a signing secret (`whsec_...`). Put it in `STRIPE_WEBHOOK_SECRET`.

### 5. Try it

Pay with Stripe's test card `4242 4242 4242 4242`, any future expiry, any CVC.

## 🔑 Environment Variables

<details>
<summary><b>server/.env</b></summary>

| Variable | Notes |
|----------|-------|
| `DATABASE_URL` | Neon **pooled** connection string (runtime) |
| `DIRECT_URL` | Neon **direct** connection string (migrations) |
| `JWT_SECRET` | Long random string |
| `REFRESH_SECRET` | Long random string |
| `DUFFEL_ACCESS_TOKEN` | Start with the test token (`duffel_test_...`) |
| `STRIPE_SECRET_KEY` | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` from `stripe listen` |
| `CLIENT_URL` | `http://localhost:5173` |
| `PORT` | `4000` |

</details>

<details>
<summary><b>client/.env</b></summary>

| Variable | Notes |
|----------|-------|
| `VITE_API_URL` | `http://localhost:4000/api` |
| `VITE_STRIPE_PUBLISHABLE_KEY` | `pk_test_...` |

</details>

> [!WARNING]
> Never commit `.env` files. Only public values belong in the client. Secret keys stay on the server.

## 📡 API Reference

<details>
<summary><b>Show all endpoints</b></summary>

| Method | Path | Access | Purpose |
|--------|------|--------|---------|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Log in, set cookie |
| POST | `/api/auth/logout` | Auth | Clear cookie |
| GET | `/api/auth/me` | Auth | Current user and role |
| GET | `/api/hotels` | Public | List hotels |
| GET | `/api/hotels/:id` | Public | Hotel details and room types |
| GET | `/api/hotels/:id/availability` | Public | Free rooms for `checkIn` / `checkOut` |
| GET | `/api/flights/search` | Public | Duffel flight search |
| POST | `/api/bookings/checkout` | USER | Create pending booking and Stripe session |
| GET | `/api/bookings` | USER | My flights and hotels |
| GET | `/api/bookings/:id` | USER | One booking (must be yours) |
| POST | `/api/bookings/:id/cancel` | USER | Cancel and refund per policy |
| GET | `/api/portal/rooms` | HOTEL_ADMIN | Rooms with Free/Booked status and due date |
| GET | `/api/portal/reservations` | HOTEL_ADMIN | Reservations for own hotel |
| POST | `/api/webhooks/stripe` | Stripe signature | Payment events |

</details>

> [!NOTE]
> Mount the Stripe webhook route **before** `express.json()` so the raw body is available for signature verification.

## 🔒 Auth and Access Control

- Passwords hashed with argon2 (or bcrypt, cost 12). Hashes are never returned or logged.
- Short-lived JWT plus refresh token in `httpOnly`, `Secure`, `SameSite=Lax` cookies. No tokens in `localStorage`.
- `requireAuth` verifies the cookie. `requireRole("HOTEL_ADMIN")` guards the portal.
- Every booking query is scoped with `where: { userId: req.user.id }`.
- The portal derives the hotel from `req.user.managedHotelId`, never from the request body.
- React's `ProtectedRoute` is for UX only. The server is the real protection.
- Also: `helmet`, CORS limited to the client origin, rate limiting on `/auth`, generic login errors.

| Route | Guard |
|-------|-------|
| `/`, `/hotels`, `/hotels/:id`, `/flights` | Public |
| `/login`, `/register` | Guest only |
| `/checkout`, `/trips` | Logged in |
| `/portal` | `HOTEL_ADMIN` |

## 🎨 Theme: Origin Green

| Token | Hex | Use |
|-------|-----|-----|
| `origin-deep` | `#0B3D2E` | Navbar, footer, headings |
| `origin` | `#1F7A4D` | Primary buttons, links |
| `origin-leaf` | `#34C77B` | Highlights, success, focus rings |
| `origin-mint` | `#E6F4EC` | Cards, section backgrounds |
| `origin-sand` | `#F5F1E8` | Page background |
| `origin-amber` | `#E8B04B` | Accent, prices |

```js
// tailwind.config.js
theme: { extend: { colors: {
  origin: {
    deep: '#0B3D2E', DEFAULT: '#1F7A4D', leaf: '#34C77B',
    mint: '#E6F4EC', sand: '#F5F1E8', amber: '#E8B04B',
  }
}}}
```

## 🌱 Seed Data

`npx prisma db seed` creates:

- **Origin Hotel**, Addis Ababa, rooms `101`-`110` (mix of `SINGLE`, `DOUBLE`, `SUITE`)
- One `HOTEL_ADMIN` user linked to Origin Hotel. Change its password outside local development.

## 🗺️ Roadmap

- [ ] **1. Foundation:** repo, env validation, Prisma schema, Neon migration, seed
- [ ] **2. Auth:** register, login, logout, `/me`, `ProtectedRoute`, roles
- [ ] **3. Hotels:** list, detail, availability, overlap constraint
- [ ] **4. Flights:** Duffel search and offer display
- [ ] **5. Payments:** checkout session, webhook, holds, expiry, confirmation
- [ ] **6. Duffel orders:** order on webhook, refund on failure
- [ ] **7. My Trips and Portal:** trips page, hotel room dashboard
- [ ] **8. Polish:** theme, error states, rate limits, tests, deployment

## 🤝 Contributing

1. Fork the repo and create a branch: `git checkout -b feature/your-feature`
2. Commit your changes: `git commit -m "Add your feature"`
3. Push: `git push origin feature/your-feature`
4. Open a Pull Request

Please keep changes focused and validate all new endpoints with Zod.

## 📄 License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for details.