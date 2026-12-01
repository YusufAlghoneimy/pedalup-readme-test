<h1 align="center">Milestone 3 · Backend API</h1>

<p align="center">A secure REST API in Node.js and Express that turns the Milestone 2 database into a working bike rental service.</p>

<p align="center">
  <a href="../../README.md"><img alt="Overview" src="https://img.shields.io/badge/Overview-d0d7de?style=for-the-badge"></a>
  <a href="../../docs/milestone-1/README.md"><img alt="Milestone 1" src="https://img.shields.io/badge/Milestone%201-d0d7de?style=for-the-badge"></a>
  <a href="../../docs/milestone-2/README.md"><img alt="Milestone 2" src="https://img.shields.io/badge/Milestone%202-d0d7de?style=for-the-badge"></a>
  <a href="../../docs/milestone-3/README.md"><img alt="Milestone 3" src="https://img.shields.io/badge/Milestone%203-24292f?style=for-the-badge"></a>
</p>

## Summary

| Aspect | Details |
|---|---|
| **Stack** | Node.js, Express 5, PostgreSQL, `pg`, `bcrypt`, `jsonwebtoken`, `qrcode` |
| **Endpoints** | 19, grouped into six modules |
| **Security** | JWT for people, a shared device key for bike hardware, role checks for admin routes |
| **Testing** | Postman collection with 39 requests and 59 tests, all passing on a fresh database |

## Architecture

Every request passes through the same four layers. A controller never writes SQL, and a service never touches the request or the response, so each part can be read and tested on its own.

```mermaid
flowchart LR
    REQ(["HTTP request"]) --> RT["Route"] --> MW["Middleware"] --> CT["Controller"] --> SV["Service"] --> DB[("PostgreSQL")]
    MW -. "401 or 403" .-> ERR["Error handler"]
    SV -. "HttpError" .-> ERR
```

| Layer | Responsibility |
|---|---|
| **Route** | Maps a URL and method to a controller and lists the middleware it needs |
| **Middleware** | `authenticate` checks the JWT, `authorize` checks the role, `deviceAuth` checks the bike's key |
| **Controller** | Reads the request, calls one service function and sends the response |
| **Service** | Applies the business rules and runs the SQL, using transactions where several rows change together |
| **Error handler** | Turns every error into the same JSON shape with the right status code |

<details>
<summary><b>Source folder</b></summary>
<br>

```text
src/
├── server.js               starts the API after checking the database connection
├── app.js                  Express setup, JSON parsing, routes, error handler
├── config/db.js            PostgreSQL connection pool
├── middleware/
│   ├── auth.js             authenticate (valid JWT) and authorize (allowed role)
│   ├── deviceAuth.js       x-device-key check for the bike lock and GPS
│   └── errorHandler.js     turns every error into a JSON response
├── routes/                 one file per module, plus index.js
├── controllers/            one file per module
├── services/               one file per module
└── utils/
    ├── httpError.js        error with an HTTP status code
    └── sustainability.js   distance, CO2 saved and calories for a ride
```

</details>

## The unlock flow

Unlocking is the core of the service. Scanning the QR code runs one database transaction: either every step below succeeds, or nothing changes.

```mermaid
sequenceDiagram
    autonumber
    actor Rider
    participant API as Express API
    participant DB as PostgreSQL
    participant Lock as Bike lock
    Rider->>API: POST /bikes/:id/unlock with JWT and QR payload
    Note over API: authenticate and authorize('rider')
    API->>DB: BEGIN, lock the bike row (FOR UPDATE)
    API->>DB: check QR code, bike available, rider not blocked, no active ride
    API->>DB: bike in use and UNLOCKED, dock freed, new session opened
    API->>DB: COMMIT
    API-->>Rider: 201 Created with the rental
    Lock->>API: GET /bikes/:id/lock-status with x-device-key
    API-->>Lock: command unlock
```

<table>
  <tr>
    <td width="70%" align="center"><img src="../images/m3/unlock-bike-201.png" alt="Postman: unlock returns 201 with the new rental"></td>
    <td width="30%" align="center"><img src="../images/m3/bike-qr-code.png" alt="QR code generated for a bike" width="200"></td>
  </tr>
  <tr>
    <td align="center"><sub>The unlock request returns the new rental</sub></td>
    <td align="center"><sub>The QR code generated when a bike is added</sub></td>
  </tr>
</table>

Ending a ride is the mirror image: one transaction closes the session, parks the bike in a free dock at the end station, locks it, and stores the distance, the CO2 saved and the calories burned. A full station is refused with `409`.

## Getting started

**Requirements:** Node.js 18 or newer, PostgreSQL with pgAdmin, Postman.

1. **Database.** Create an empty database `smart_bike_rental` and run the scripts in [`schema/`](../../schema) in this order:

   | Order | Script | Adds |
   |:-:|---|---|
   | 1 | `01_create_tables.sql` | Tables and foreign keys |
   | 2 | `02_constraints_indexes.sql` | Checks and indexes |
   | 3 | `03_seed_data.sql` | Sample data |
   | 4 | `04_milestone3_changes.sql` | Columns the API needs |
   | 5 | `test_passwords.sql` | Known passwords for the test accounts |

2. **Configuration.** Copy `.env.example` to `.env` and set your PostgreSQL password.

   | Variable | Meaning |
   |---|---|
   | `PORT` | Port of the API, `3000` |
   | `DATABASE_URL` | PostgreSQL connection string |
   | `JWT_SECRET` | Secret used to sign login tokens |
   | `DEVICE_KEY` | Key the bike hardware sends; keep `bike-device-key-123` to match the Postman collection |

3. **Install and run.**

   ```bash
   npm install
   npm run dev
   ```

   The terminal prints `API on :3000`. Opening `http://localhost:3000/api/health` returns `{"status":"ok"}`.

> [!IMPORTANT]
> `.env` holds the database password and the JWT secret. It is listed in `.gitignore` and must never be committed.

### Test accounts

| Role | Email | Password |
|---|---|---|
| Rider | `rider01@giu.example` | `Rider123!` |
| Admin | `admin1@bikes.example` | `Admin123!` |

## API reference

| Method | Endpoint | Access | Purpose | Story |
|:-:|---|:-:|---|:-:|
| `POST` | `/api/auth/register` | public | Create a rider account with a GIU email | US-001 |
| `POST` | `/api/auth/login` | public | Log in and receive a JWT; locks after 5 failed attempts | US-003 |
| `GET` | `/api/users/me` | JWT | Own profile | US-021 |
| `PATCH` | `/api/users/me` | rider | Update name and phone | US-021 |
| `GET` | `/api/users/me/stats` | rider | Total distance, CO2 saved and calories | US-021 |
| `GET` | `/api/stations` | JWT | Stations with free bikes and docks | US-004 |
| `POST` | `/api/stations` | admin | Add a station and its docks | US-022 |
| `GET` | `/api/bikes` | JWT | List bikes, filter by status and station | US-005 |
| `POST` | `/api/bikes` | admin | Register a bike and generate its QR code | US-023 |
| `PATCH` | `/api/bikes/:id/status` | admin | Set a bike to maintenance or available | US-023 |
| `POST` | `/api/bikes/:id/unlock` | rider | Scan the QR code, open the lock, start the ride | US-006 |
| `GET` | `/api/bikes/:id/lock-status` | device | The lock asks whether to open | US-006 |
| `POST` | `/api/bikes/:id/location` | device | The bike reports its GPS position | US-026 |
| `GET` | `/api/bikes/:id/location` | JWT | Read a bike's last position | US-026 |
| `POST` | `/api/rentals/:id/end` | rider | Return the bike to a dock and close the ride | US-011 |
| `GET` | `/api/rentals/history` | rider | Own past rides | US-021 |
| `POST` | `/api/reports` | rider | Report a damaged bike | US-018 |
| `GET` | `/api/reports` | admin | All reports, filter by status | US-027 |
| `GET` | `/api/admin/stats` | admin | Fleet summary | US-025, US-026 |

### Status codes

| Code | Meaning in this API |
|:-:|---|
| `200` | Request succeeded |
| `201` | Account, station, bike, rental or report created |
| `400` | Missing or invalid input, invalid QR code |
| `401` | Missing or invalid token, wrong device key |
| `403` | Role not allowed, account locked or blocked |
| `404` | Bike, station, rental or route not found |
| `409` | Bike already in use, active ride exists, station full, duplicate email |

## Testing

The collection in [`postman/`](../../postman/PedalUpAPI.postman_collection.json) has one folder per module. Login requests store their tokens in collection variables, and later requests reuse them, so the whole collection runs in order with no manual steps.

<table>
  <tr>
    <td width="60%" align="center"><img src="../images/m3/postman-runner-all-green.png" alt="Postman Collection Runner, every request passing"></td>
    <td width="40%" align="center"><img src="../images/m3/newman-summary.png" alt="Newman summary, 39 requests and 59 assertions, none failed"></td>
  </tr>
  <tr>
    <td align="center"><sub>Collection Runner in Postman</sub></td>
    <td align="center"><sub>The same collection run from the command line with Newman</sub></td>
  </tr>
</table>

To run it: reset the database with the five scripts, start the API, then in Postman choose **Import**, select the collection file and click **Run**. From a terminal, `newman run postman/PedalUpAPI.postman_collection.json` gives the same result.

### Negative tests

The collection checks that the API refuses what it should, not only that it accepts valid requests.

| Case | Expected |
|---|---|
| No token | `401` |
| Rider calling an admin route | `403` |
| Admin trying to unlock a bike | `403` |
| Fake QR code | `400` |
| Unlocking a bike that is already in use | `409` |
| Ending a ride twice | `409` |
| Wrong device key | `401` |
| Location outside the valid range | `400` |
| Adding a bike to a full station | `409` |

<table>
  <tr>
    <td width="50%" align="center"><img src="../images/m3/rider-on-admin-route-403.png" alt="A rider adding a station is refused with 403"></td>
    <td width="50%" align="center"><img src="../images/m3/device-key-wrong-401.png" alt="A wrong device key is refused with 401"></td>
  </tr>
  <tr>
    <td align="center"><sub>A rider on an admin route is refused</sub></td>
    <td align="center"><sub>A device with the wrong key is refused</sub></td>
  </tr>
</table>

## Database changes

The API needed six columns that Milestone 2 did not have. They are added to existing tables by [`04_milestone3_changes.sql`](../../schema/04_milestone3_changes.sql); no existing column is changed or removed.

| Column | Used by |
|---|---|
| `bikes.lock_state` | Unlock, end ride and the lock device |
| `riders.full_name`, `riders.phone` | Profile update |
| `sessions.distance_km`, `co2_saved_g`, `calories_burned` | End ride and rider statistics |

Every request was checked against the database in pgAdmin.

<table>
  <tr>
    <td align="center"><img src="../images/m3/pgadmin-password-hash.png" alt="pgAdmin: passwords stored as bcrypt hashes"></td>
  </tr>
  <tr>
    <td align="center"><sub>Passwords are stored as bcrypt hashes, never as plain text</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="../images/m3/pgadmin-bike-after-ride.png" alt="pgAdmin: bike available, locked and back in a dock after the ride"></td>
  </tr>
  <tr>
    <td align="center"><sub>After a ride ends, the bike is available, locked and parked in a dock</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="../images/m3/pgadmin-bike-location.png" alt="pgAdmin: latitude, longitude and time updated by the device"></td>
  </tr>
  <tr>
    <td align="center"><sub>A location report from the device updates the position and its time</sub></td>
  </tr>
</table>

## How it was built

| Step | Work | Checked by |
|:-:|---|---|
| 1 | Added the six columns in `04_milestone3_changes.sql` | Running scripts 01 to 04 on an empty database |
| 2 | Project setup: layered folders, database pool, error handler, health route | `GET /api/health` |
| 3 | Security middleware and the auth module | Register, duplicate email, login for rider and admin, account lock |
| 4 | Stations | Listing, admin only creation, missing token |
| 5 | Bikes and QR codes | Filtering, full station, status changes |
| 6 | Unlock and lock status | Fake QR code, second unlock, device key |
| 7 | Rentals | End ride, ride history, CO2 and calories |
| 8 | Live location | Device updates, range checks |
| 9 | Users | Profile, update, statistics |
| 10 | Reports and fleet statistics | Admin only access |
| 11 | Full collection run on a fresh database | Postman Runner and Newman: 59 of 59 tests pass |
