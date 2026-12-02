# PS Car Care (MERN)

Website for PS Car Care, Albury NSW: public site, customer accounts, online booking
and a staff admin panel. Customers and staff share one login; staff join by invite.

```
server/   Express + MongoDB API
client/   React (Vite) website
```

## Quick start (VS Code)

Once `server/.env` is filled in (step 2), from the project folder:

```bash
npm install && npm run install:all   # first time only
npm run dev                          # API on :5000 + website on http://localhost:5173
```

Or in VS Code: **Terminal > Run Build Task** (Ctrl+Shift+B) starts both, and the
**Run and Debug** panel has "Open website (Chrome/Edge)" and "Debug API".

## 1. What you need

- Node.js 18 or newer
- A MongoDB database: free MongoDB Atlas, or MongoDB installed locally

## 2. Run it locally

**API**

```bash
cd server
npm install
cp .env.example .env
```

Fill in `.env`:

- `MONGO_URI` (your Atlas or local connection string)
- `JWT_SECRET`. Generate it with
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- `ADMIN_EMAIL`: the owner's email
- `ADMIN_PASSWORD`: the owner's first password, at least 12 characters

Then:

```bash
npm run seed:services   # sets the 4 services and prices (safe to run again)
npm run seed:admin      # creates the owner admin from ADMIN_EMAIL and ADMIN_PASSWORD
npm run dev             # API on http://localhost:5000
```

After `seed:admin` has run, remove `ADMIN_PASSWORD` from `.env`. If the email already exists,
the script changes nothing and says so.

**Website** (second terminal)

```bash
cd client
npm install
npm run dev             # http://localhost:5173
```

## 3. Logging in

Everyone uses the same page: `http://localhost:5173/login`, with email and password.

- **Customers** sign up at `/signup` and land on **My bookings** after logging in.
- **Admins** land on the admin panel (`/admin`). The **Admin** link in the menu only appears for them.
- The account's role is stored in the database. The server re-reads it on every request and never trusts
  the browser, so a customer can never open the admin area or its API.

The owner logs in for the first time with `ADMIN_EMAIL` and `ADMIN_PASSWORD` (step 2).

**Customers have three ways in** (all on the same login box; each creates the account if it's new):

1. **Sign in / Sign up with Google.** Needs `GOOGLE_CLIENT_ID` in the server's `.env`
   (Google Cloud Console > APIs & Services > Credentials > OAuth client ID, type *Web application*).
   Under *Authorized JavaScript origins* add `http://localhost:5173` and your live site, e.g. `https://your-site.vercel.app`.
   The button only appears once the ID is set. People without a Google account get a "Create one" link.
2. **Email me a code.** A 6-digit code, valid 10 minutes, works once, 5 wrong tries and it stops working,
   one new code per minute. Locally, without email settings, the code is printed in the API terminal.
   On Render's free plan SMTP is blocked, so set `BREVO_API_KEY` and `MAIL_FROM` (a sender verified in Brevo).
3. **Email + password**, as before.

Staff (admins) can only use email + password. Google and email codes refuse admin emails.

## 4. Adding staff as admins

Admin panel > **Staff** > enter the person's name and email > **Invite as admin**.

- Any logged-in admin can invite others.
- The invite creates an admin account with no password yet, and a link: `/accept-invite?token=...`
- With SMTP settings in `.env`, the link is emailed automatically. Without them, the panel shows the link
  with a **Copy** button so you can send it yourself (text, email, etc.).
- The invited person opens the link, chooses a password (at least 10 characters, typed twice),
  then logs in on the normal `/login` page.
- The link works **once** and expires after **48 hours**.
- An email can't be both a customer and an admin: inviting an email that already has an account is refused.
- **Send new invite**: for staff who never set a password, whose link expired, or who forgot their password.
  It clears their password, logs them out everywhere, and creates a fresh link.
- **Deactivate** blocks someone straight away, even if they are logged in. **Reactivate** lets them back in.
  You cannot deactivate yourself.

## 5. How logins are protected

- Passwords are hashed with bcrypt. No API ever returns a password or hash.
- One session cookie (`token`): httpOnly, SameSite=Lax, Secure in production.
  Admin sessions last 12 hours, customer sessions 7 days.
- Every protected request loads the user from the database and checks they still exist, are active and
  have the right role. Deactivated users are refused immediately.
- 5 wrong passwords lock the account for 15 minutes. Login, signup and accept-invite are rate limited per IP.
- Wrong password and unknown email give the same "Invalid email or password" message.
- Invite tokens are random; only their SHA-256 hash is stored, and they are deleted once used.
- Damage photos are only viewable by logged-in admins.

## 6. Going live

- Host the website and API under the same site (for example `pscarcare.com.au` and `api.pscarcare.com.au`) so the session cookie is sent to the API.
- Set `NODE_ENV=production`, `CLIENT_URL` to the website address (invite links use it).
- Add SMTP settings if you want invite emails sent automatically.
- Uploaded photos are stored in `server/uploads`. On hosts with temporary disks (Render free tier), move them to Cloudinary or S3.

## Website content: services, FAQ, reviews

- **Service details** (the "Details" button on each service) and the **FAQ** text live in
  `client/src/data/siteContent.js`. Edit the words there. Services are matched by words in their name.
- Pictures are original illustrations (`client/src/components/Illustration.jsx`). To use a real photo,
  put it in `client/public/img/` and add `photo: '/img/name.jpg'` to that service or question.
- **Reviews** section, set in the server's `.env` (all optional):
  - nothing: "Write a review" / "See our reviews" open a Google search for the shop
  - `GOOGLE_PLACE_ID`: direct links to the shop's Google review form and reviews
  - `GOOGLE_REVIEW_URL`: the owner's own link from Google Business Profile > *Ask for reviews* (most reliable)
  - `GOOGLE_PLACES_API_KEY` (with the Place ID): live star rating and latest reviews. Needs a Google Cloud
    billing account; the API asks Google at most every 6 hours, well inside the free monthly usage.
- Customers see a "Rate us on Google" button on completed bookings in **My bookings**.
  Every star rating goes to Google: Google doesn't allow sending only happy customers to review.

## Not built yet

- Online deposit payments (Stripe). For now customers pay at the shop only; the deposit option is
  off (`DEPOSITS_ENABLED` in `server/config.js`, plus the payment choice in `client/src/pages/Book.jsx`).
- Real SMS reminders (needs a provider such as Twilio). The reminder preference and mobile number are saved.
- (Done) Admin uploads before/after gallery photos to Cloudinary (Admin > Gallery).
- Booking length (long jobs such as PPF, which takes 1 day, currently hold only one time slot).
