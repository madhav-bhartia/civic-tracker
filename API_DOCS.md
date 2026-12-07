# CivicTracker Phase 3 — API Reference

## Variables

Define these variables in your API client (e.g., Hoppscotch Environment) or substitute them when testing:

| Variable | Example / Default Value | Description |
| :--- | :--- | :--- |
| `{{baseUrl}}` | `http://localhost:3000` | Express server origin (`PORT` in `server.js`) |
| `{{reportId}}` | `REP-1001` | Custom report ID (`id` field, e.g., `REP-1001`–`REP-9999`) |
| `{{userName}}` | `Demo Citizen` | User's full name |
| `{{userEmail}}` | `demo@civic.org` | Unique normalized (lowercase) email address |
| `{{userPassword}}` | `pass123` | Account password (min 6 chars on signup) |
| `{{userRole}}` | `Citizen` | `"Citizen"` or `"Ward Officer"` |
| `{{userPincode}}` | `122001` | 6-digit Indian PIN code |
| `{{status}}` | `Reported` | `"Reported"`, `"In Progress"`, or `"Resolved"` |
| `{{priority}}` | `Standard` | `"Standard"`, `"High"`, or `"Emergency"` |
| `{{lat}}` | `28.4595` | Latitude for external reverse-geocoding |
| `{{lon}}` | `77.0266` | Longitude for external reverse-geocoding |

**Headers:** `Content-Type: application/json` (for all `POST` / `PATCH` requests with a JSON body)

---

## Endpoint Overview

| Method | URL | Route File | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `{{baseUrl}}/api/auth/signup` | `routes/auth.js` | Register a user in MongoDB |
| `POST` | `{{baseUrl}}/api/auth/login` | `routes/auth.js` | Verify credentials against MongoDB |
| `GET` | `{{baseUrl}}/api/auth/users-json` | `routes/auth.js` | Read users from local `users.json` (`fs`) |
| `POST` | `{{baseUrl}}/api/auth/users-json` | `routes/auth.js` | Save users to local `users.json` (`fs`) |
| `GET` | `{{baseUrl}}/api/index` | `routes/index.js` | Get status totals and sorted reports |
| `POST` | `{{baseUrl}}/api/form` | `routes/form.js` | Create a new pothole or streetlight report |
| `GET` | `{{baseUrl}}/api/submitted` | `routes/submitted.js` | Fetch all reports for the ledger |
| `PATCH` | `{{baseUrl}}/api/submitted/{{reportId}}` | `routes/submitted.js` | Update or cycle a report's `status` |
| `DELETE` | `{{baseUrl}}/api/submitted/{{reportId}}` | `routes/submitted.js` | Delete a report by `id` |

---

## 1. Auth & Local JSON (`routes/auth.js`)

### `POST {{baseUrl}}/api/auth/signup`
Registers a new user in the `users` MongoDB collection.

**Request Body:**
```json
{
  "name": "{{userName}}",
  "email": "{{userEmail}}",
  "role": "{{userRole}}",
  "pincode": "{{userPincode}}",
  "password": "{{userPassword}}"
}
```
*Required:* `name`, `email`, `pincode`, `password` (`role` defaults to `"Citizen"`).

**Responses:**
* **`201 Created`**
  ```json
  {
    "user": {
      "name": "{{userName}}",
      "email": "{{userEmail}}",
      "role": "{{userRole}}",
      "pincode": "{{userPincode}}"
    }
  }
  ```
* **`400 Bad Request`:** `{ "error": "All required fields must be provided" }`
* **`409 Conflict`:** `{ "error": "Email is already registered" }`
* **`500 Internal Server Error`:** `{ "error": "Failed to create account" }`

---

### `POST {{baseUrl}}/api/auth/login`
Verifies `email` and `password` against the `users` MongoDB collection.

**Request Body:**
```json
{
  "email": "{{userEmail}}",
  "password": "{{userPassword}}"
}
```
*Required:* `email`, `password`.

**Responses:**
* **`200 OK`**
  ```json
  {
    "user": {
      "name": "{{userName}}",
      "email": "{{userEmail}}",
      "role": "{{userRole}}",
      "pincode": "{{userPincode}}"
    }
  }
  ```
* **`400 Bad Request`:** `{ "error": "Email and password are required" }`
* **`401 Unauthorized`:** `{ "error": "Invalid email or password" }`
* **`500 Internal Server Error`:** `{ "error": "Failed to sign in" }`

---

### `GET {{baseUrl}}/api/auth/users-json`
Reads `users.json` from disk using `fs.promises.readFile`.

**Responses:**
* **`200 OK`:** JSON array of user objects (returns `[]` if `users.json` does not exist).
* **`500 Internal Server Error`:** `{ "error": "Failed to read users.json" }`

---

### `POST {{baseUrl}}/api/auth/users-json`
Writes user records to `users.json` on disk using `fs.promises.writeFile`.

**Request Body Options:**
1. **Empty body (`None`):** Queries all users from MongoDB (excluding `_id`, `password`, `__v`, `createdAt`, `updatedAt`) and writes them to `users.json`.
2. **Array:** Overwrites `users.json` with the provided JSON array.
3. **Single object with `email`:** Appends `{ name, email, role, pincode }` to existing `users.json`.
   ```json
   {
     "name": "{{userName}}",
     "email": "{{userEmail}}",
     "role": "{{userRole}}",
     "pincode": "{{userPincode}}"
   }
   ```

**Responses:**
* **`201 Created`:** `{ "message": "Saved users to users.json", "users": [ ... ] }`
* **`500 Internal Server Error`:** `{ "error": "Failed to save users.json" }`

---

## 2. Home Dashboard (`routes/index.js`)

### `GET {{baseUrl}}/api/index`
Returns aggregated status counts and all reports sorted newest-first (`timestamp: -1`).

**Responses:**
* **`200 OK`**
  ```json
  {
    "totals": {
      "reported": 1,
      "in progress": 1,
      "resolved": 1
    },
    "reports": [
      {
        "id": "{{reportId}}",
        "category": "pothole",
        "priority": "{{priority}}",
        "title": "Deep Pothole on Main St",
        "location": "Main St & 4th Ave",
        "roadName": "Main St",
        "sector": "Main St",
        "city": "Gurugram",
        "state": "Haryana",
        "pinCode": "{{userPincode}}",
        "severity": 8,
        "status": "{{status}}",
        "timestamp": "2026-11-18T02:12:43.560Z",
        "time": "2 hours ago",
        "author": "{{userName}}"
      }
    ]
  }
  ```
* **`500 Internal Server Error`:** `{ "error": "Failed to load dashboard data" }`

---

## 3. Issue Submission (`routes/form.js`)

### `POST {{baseUrl}}/api/form`
Creates a new pothole or streetlight report in MongoDB. If `id` is omitted, generates `"REP-" + 4 digits`.

**Request Body (Pothole Variant):**
```json
{
  "id": "{{reportId}}",
  "category": "pothole",
  "priority": "{{priority}}",
  "title": "Pothole on {{roadName}}",
  "location": "{{roadName}}, {{sector}}, {{city}} - {{userPincode}}",
  "roadName": "MG Road",
  "sector": "Sector 14",
  "city": "Gurugram",
  "state": "Haryana",
  "pinCode": "{{userPincode}}",
  "severity": 8,
  "lanePosition": "Center Lane",
  "status": "{{status}}",
  "author": "{{userName}}"
}
```

**Request Body (Streetlight Variant):**
```json
{
  "id": "{{reportId}}",
  "category": "streetlight",
  "priority": "{{priority}}",
  "title": "Broken Streetlight on {{roadName}}",
  "location": "{{roadName}}, {{sector}}, {{city}} - {{userPincode}}",
  "roadName": "Elm St",
  "sector": "Sector 4",
  "city": "Gurugram",
  "state": "Haryana",
  "pinCode": "{{userPincode}}",
  "poleId": "ST-1042",
  "issueType": "Completely Dark / Not Working",
  "polePosition": "Right Sidewalk",
  "severity": 6,
  "status": "{{status}}",
  "author": "{{userName}}"
}
```
*Required:* `title`, `location`.

**Responses:**
* **`201 Created`:** Saved `Report` document JSON.
* **`400 Bad Request`:** `{ "error": "Title and location are required" }`
* **`500 Internal Server Error`:** `{ "error": "Failed to submit report" }`

---

## 4. Civic Ledger CRUD (`routes/submitted.js`)

### `GET {{baseUrl}}/api/submitted`
Fetches all reports from MongoDB sorted newest-first (`timestamp: -1`).

**Responses:**
* **`200 OK`:** JSON array of `Report` documents.
* **`500 Internal Server Error`:** `{ "error": "Failed to load reports" }`

---

### `PATCH {{baseUrl}}/api/submitted/{{reportId}}`
Updates a report's `status` matched by custom `{ id: reportId }`.

**Request Body (Optional):**
* Empty body (`None` or `{}`): Cycles status automatically (`"Reported"` -> `"In Progress"` -> `"Resolved"` -> `"Reported"`).
* Explicit status:
  ```json
  {
    "status": "{{status}}"
  }
  ```

**Responses:**
* **`200 OK`:** Updated `Report` document JSON.
* **`404 Not Found`:** `{ "error": "Report not found" }`
* **`500 Internal Server Error`:** `{ "error": "Failed to update report" }`

---

### `DELETE {{baseUrl}}/api/submitted/{{reportId}}`
Deletes a report from MongoDB matched by custom `{ id: reportId }`.

**Responses:**
* **`200 OK`:** `{ "message": "Report deleted", "id": "{{reportId}}" }`
* **`404 Not Found`:** `{ "error": "Report not found" }`
* **`500 Internal Server Error`:** `{ "error": "Failed to delete report" }`

---

## 5. External API (Frontend)

Called directly from `public/form.js` and `public/streetlight.js` when clicking `#locate-btn`:

* **URL:** `https://nominatim.openstreetmap.org/reverse?format=json&lat={{lat}}&lon={{lon}}`
* **Method:** `GET`
* **Effect:** Auto-fills `roadName`, `sector`, `city`, `state`, and `pinCode` from `address`.

---

## 6. MongoDB Schemas

* **`User` (`models/User.js`):** `name` *(String, required)*, `email` *(String, required, unique, lowercase)*, `password` *(String, required)*, `role` *(String, default `"Citizen"`)*, `pincode` *(String, required)*, `createdAt`, `updatedAt`.
* **`Report` (`models/Report.js`):** `id` *(String, required, unique)*, `category` *(String, default `"pothole"`)*, `priority` *(String, default `"Standard"`)*, `title` *(String, required)*, `location` *(String, required)*, `roadName`, `sector`, `city`, `state`, `pinCode`, `severity` *(Number, default `5`)*, `status` *(String, default `"Reported"`)*, `timestamp`, `time` *(default `"Just now"`)*, `author` *(default `"Anonymous"`)*, `lanePosition`, `poleId`, `issueType`, `polePosition`, `createdAt`, `updatedAt`.
