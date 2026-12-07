# CivicTracker

A hyper-local civic issue reporting and tracking web application built for **CSE 2022 — Web Programming** (Batch 2025, 3rd Semester, Group 5). Citizens can report road hazards and broken streetlights with location details and severity ratings, while tracking resolution progress through a live community ledger.

## Features

- **Community Dashboard (`public/index.html`)**: Live status totals (`Reported`, `In Progress`, `Resolved`), area filtering, and a dynamic feed of recent reports.
- **Category & Priority Selection (`public/category.html`)**: Guided selection between **Pothole & Road Damage** and **Broken Streetlight** with urgency levels (`Standard`, `High`, `Emergency`).
- **Targeted Issue Forms (`public/form.html`, `public/streetlight.html`)**: Client-side inline validation, 1–10 severity slider, photo preview, and one-click GPS reverse geocoding via the **OpenStreetMap Nominatim API**.
- **Live Civic Ledger (`public/submitted.html`)**: Searchable and filterable list of reported issues with full MongoDB CRUD support—creating reports, cycling triage status (`PATCH`), and deleting entries (`DELETE`).
- **Role-Based Authentication & JSON Export (`public/auth.html`)**: Sign Up, Sign In, and Sign Out for **Citizen** and **Ward Officer** accounts stored in MongoDB, plus server-side `users.json` read/write using Node's `fs` module.

## Tech Stack

- **Frontend**: Vanilla HTML5, CSS3 (Flexbox & Grid, accessible light theme with 44px touch targets and `:focus-visible` states), Vanilla JavaScript (ES6+, Fetch API)
- **Backend**: Node.js, Express.js
- **Database & Local Storage**: MongoDB with Mongoose ODM, plus local JSON file API (`fs.promises`)
- **External API**: OpenStreetMap Nominatim Reverse Geocoding API

## Project Structure

```text
civic-tracker/
├── server.js          # Express server, static hosting, MongoDB connection & seeding
├── package.json       # Project metadata and dependencies (express, mongoose)
├── users.json         # Local JSON user export file managed via Node fs
├── API_DOCS.md        # Full REST API endpoint reference
├── models/
│   ├── User.js        # Mongoose schema for users
│   └── Report.js      # Mongoose schema for pothole & streetlight reports
├── routes/
│   ├── auth.js        # Signup, Login, and users.json fs endpoints
│   ├── index.js       # Dashboard totals and recent reports endpoint
│   ├── form.js        # Report creation endpoint
│   └── submitted.js   # Ledger read, status update (PATCH), and delete (DELETE)
└── public/            # Static frontend pages, stylesheets, and scripts
```

## Setup & Running Locally

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure MongoDB**
   - By default, `server.js` connects to `mongodb://127.0.0.1:2007/civictracker`.
   - To use a custom MongoDB URI (local port `27017` or MongoDB Atlas), set the `MONGO_URI` environment variable:
     ```bash
     MONGO_URI="mongodb://127.0.0.1:27017/civictracker" npm start
     ```
     Or with an env file:
     ```bash
     node --env-file=your-credentials.env server.js
     ```

3. **Start the server**
   ```bash
   npm start
   ```
   Open `http://localhost:3000` in your browser.

4. **Demo Credentials**
   On first startup with an empty database, the server automatically seeds 3 sample reports and a demo user:
   - **Email:** `demo@civic.org`
   - **Password:** `pass123`

## API Reference

See [API_DOCS.md](./API_DOCS.md) for request payloads, response formats, and status codes for all endpoints.

## Team Members (Group 5)

| Member | Role & Module Ownership |
| :--- | :--- |
| **Madhav Bhartia** *(Team Lead)* | Express server setup, MongoDB connection, auth system & local JSON API (`server.js`, `models/User.js`, `routes/auth.js`, `users.json`, `public/auth.*`, `public/about.*`) |
| **Udit Kumar** | Report schema & Live Civic Ledger CRUD (`models/Report.js`, `routes/submitted.js`, `public/submitted.*`) |
| **Tanmay Mudgal** | Report submission API & road hazard form (`routes/form.js`, `public/form.*`) |
| **Aditya Singh** | Issue category selection & broken streetlight form (`public/category.*`, `public/streetlight.*`) |
| **Ketan Agrawal** | Home dashboard API, live counters & recent reports feed (`routes/index.js`, `public/index.*`) |
