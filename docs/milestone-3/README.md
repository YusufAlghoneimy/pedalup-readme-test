<p align="center"><img src="../../docs/assets/banner-milestone-3.png" alt="Milestone 3" width="100%"></p>

<p align="center">
  <a href="../../README.md"><img src="../../docs/assets/nav-overview.png" alt="Overview" width="160"></a>
  <a href="../../docs/milestone-1/README.md"><img src="../../docs/assets/nav-milestone-1.png" alt="Milestone 1" width="160"></a>
  <a href="../../docs/milestone-2/README.md"><img src="../../docs/assets/nav-milestone-2.png" alt="Milestone 2" width="160"></a>
  <a href="../../docs/milestone-3/README.md"><img src="../../docs/assets/nav-milestone-3-active.png" alt="Milestone 3" width="160"></a>
</p>

<p align="center"><img src="../../docs/assets/stats-milestone-3.png" alt="Key numbers" width="100%"></p>

## What was built

A REST API in Node.js and Express that sits between the apps and the Milestone 2 database. It registers riders, logs people in, lists stations and bikes, unlocks a bike from its QR code, tracks it while it moves, closes the ride and records the damage reports. Nineteen endpoints in six modules, each one secured, each one tested.

## How a request travels

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontSize':'16px','primaryColor':'#ede9fe','primaryBorderColor':'#7c3aed','primaryTextColor':'#1e1033','secondaryColor':'#f5f3ff','tertiaryColor':'#faf5ff','lineColor':'#8b5cf6','clusterBkg':'#f5f3ff','clusterBorder':'#a78bfa','edgeLabelBackground':'#f5f3ff','actorBkg':'#7c3aed','actorBorder':'#5b21b6','actorTextColor':'#ffffff','actorLineColor':'#a78bfa','signalColor':'#8b5cf6','signalTextColor':'#8b5cf6','labelBoxBkgColor':'#7c3aed','labelTextColor':'#ffffff','noteBkgColor':'#ede9fe','noteBorderColor':'#7c3aed','noteTextColor':'#1e1033','sequenceNumberColor':'#ffffff'}}}%%
flowchart LR
    REQ(["Request"]):::edge --> RT["Route"] --> MW["Middleware"] --> CT["Controller"] --> SV["Service"] --> DB[("PostgreSQL")]
    MW -. "401 or 403" .-> ERR["Error handler"]:::err
    SV -. "HttpError" .-> ERR
    classDef default stroke-width:2px,font-weight:600;
    classDef edge fill:#7c3aed,stroke:#5b21b6,color:#ffffff,stroke-width:2px,font-weight:600;
    classDef err fill:#fdf2f8,stroke:#be185d,color:#831843,stroke-width:2px,font-weight:600;
```

Every request passes the same four layers, and each layer has one job.

1. **Route.** Maps a URL and a method to a controller, and lists the checks it needs.
2. **Middleware.** `authenticate` verifies the login token, `authorize('admin')` verifies the role, and `deviceAuth` verifies the key sent by bike hardware.
3. **Controller.** Reads the request, calls one service function and sends the answer. It never writes SQL.
4. **Service.** Holds the business rules and the SQL, and uses a transaction whenever several rows must change together. It never touches the request or the response.

Anything that goes wrong ends up in one error handler, so every failure comes back in the same JSON shape with the right status code.

<details>
<summary><b>Source folder</b></summary>
<br>

```text
src/
├── server.js               starts the API once the database answers
├── app.js                  Express setup, JSON parsing, routes, error handler
├── config/db.js            PostgreSQL connection pool
├── middleware/
│   ├── auth.js             authenticate and authorize
│   ├── deviceAuth.js       x-device-key check for lock and GPS
│   └── errorHandler.js     one JSON error format for the whole API
├── routes/                 one file per module, plus index.js
├── controllers/            one file per module
├── services/               one file per module
└── utils/
    ├── httpError.js        error carrying an HTTP status
    └── sustainability.js   distance, CO2 saved and calories
```

</details>

## A ride, step by step

Every screenshot below comes from the real API running against the database, with the request in Postman and the result checked in pgAdmin.

### 1. A rider signs up

<p align="center"><img src="../images/m3/register-201.png" alt="Register returns 201 with the new rider" width="75%"></p>

Registration only accepts a GIU email address, which is the client's first rule. The response is `201 Created` with the new rider and a personal referral code. Signing up twice with the same email is refused with `409`.

<p align="center"><img src="../images/m3/pgadmin-password-hash.png" alt="pgAdmin shows the password stored as a bcrypt hash" width="100%"></p>

The password never reaches the database as text. pgAdmin shows what is stored instead: a bcrypt hash that cannot be turned back into the password.

### 2. Logging in

<p align="center"><img src="../images/m3/login-admin-200.png" alt="Admin login returns a JWT" width="75%"></p>

Login checks the email against the three role tables and returns a signed token valid for one day. The token carries the user's id and role, and every later request sends it back. Five wrong passwords in a row lock a rider out for fifteen minutes.

### 3. Stations and their docks

<p align="center"><img src="../images/m3/pgadmin-docks-per-station.png" alt="pgAdmin shows four docks created for the new station" width="100%"></p>

Any logged in user can list the stations with the number of free bikes at each. Only an admin can add a station, and adding one also creates its empty docks in the same transaction. Here the new station 5 arrives with its four docks.

### 4. Adding a bike

<p align="center">
  <img src="../images/m3/add-bike-qr-201.png" alt="Adding a bike returns its QR payload and QR image" width="72%">
  <img src="../images/m3/bike-qr-code.png" alt="The generated QR code" width="24%">
</p>

An admin registers a bike at a station. The API parks it in a free dock, gives it a unique QR payload and returns the QR code as an image ready to print on the frame. A station with no free dock answers `409`.

### 5. Finding and servicing bikes

<p align="center">
  <img src="../images/m3/filter-bikes-200.png" alt="Filtering available bikes at station 1" width="49%">
  <img src="../images/m3/set-maintenance-200.png" alt="Admin sets a bike to maintenance" width="49%">
</p>

Riders filter bikes by status and station, for example the available bikes at station 1. Admins move a bike to maintenance and back. A bike that is out on a ride cannot have its status changed.

### 6. Unlocking

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontSize':'16px','primaryColor':'#ede9fe','primaryBorderColor':'#7c3aed','primaryTextColor':'#1e1033','secondaryColor':'#f5f3ff','tertiaryColor':'#faf5ff','lineColor':'#8b5cf6','clusterBkg':'#f5f3ff','clusterBorder':'#a78bfa','edgeLabelBackground':'#f5f3ff','actorBkg':'#7c3aed','actorBorder':'#5b21b6','actorTextColor':'#ffffff','actorLineColor':'#a78bfa','signalColor':'#8b5cf6','signalTextColor':'#8b5cf6','labelBoxBkgColor':'#7c3aed','labelTextColor':'#ffffff','noteBkgColor':'#ede9fe','noteBorderColor':'#7c3aed','noteTextColor':'#1e1033','sequenceNumberColor':'#ffffff'}}}%%
sequenceDiagram
    autonumber
    actor Rider
    participant API as Express API
    participant DB as PostgreSQL
    participant Lock as Bike lock
    Rider->>API: POST /bikes/:id/unlock with token and QR payload
    Note over API: authenticate, authorize rider
    API->>DB: BEGIN and lock the bike row
    API->>DB: check QR, bike free, rider not blocked, no active ride
    API->>DB: bike in use and unlocked, dock freed, ride opened
    API->>DB: COMMIT
    API-->>Rider: 201 Created with the ride
    Lock->>API: GET /bikes/:id/lock-status with device key
    API-->>Lock: unlock
```

Unlocking is one database transaction. The bike row is locked first, so two riders scanning the same bike at the same moment cannot both win. Either every step succeeds, or nothing changes.

<p align="center">
  <img src="../images/m3/lock-status-locked.png" alt="Lock status before unlocking says lock" width="49%">
  <img src="../images/m3/unlock-bike-201.png" alt="Unlock returns 201 with the new ride" width="49%">
</p>

Before the scan, the lock asks the API what to do and is told to stay locked. The rider scans the code and the API opens the ride.

<p align="center"><img src="../images/m3/lock-status-unlocked.png" alt="Lock status after unlocking says unlock" width="75%"></p>

When the lock asks again, the answer has changed to `unlock`, and the bike opens.

### 7. When the API says no

<p align="center">
  <img src="../images/m3/unlock-fake-qr-400.png" alt="A fake QR code is refused with 400" width="49%">
  <img src="../images/m3/unlock-again-409.png" alt="A bike already in use is refused with 409" width="49%">
</p>

A QR code that does not belong to the bike is refused with `400`. Trying to unlock a bike that is already out is refused with `409`, and so is a rider who already has an active ride.

### 8. Live location

<p align="center"><img src="../images/m3/pgadmin-bike-location.png" alt="pgAdmin shows the new latitude, longitude and time" width="100%"></p>

While the bike moves, its GPS unit sends its position using the device key. Each report overwrites the bike's latitude and longitude and stamps the time, which is what the live map reads.

### 9. Ending the ride

<p align="center"><img src="../images/m3/pgadmin-bike-after-ride.png" alt="pgAdmin shows the bike available, locked and in dock 7" width="100%"></p>

Ending a ride mirrors the unlock in one transaction. The ride is closed, the bike is parked in a free dock at the end station and locked, and the distance, the CO2 saved compared with a car and the calories burned are stored with the ride. A full end station answers `409`, so the rider is sent elsewhere.

### 10. Profile and statistics

<p align="center"><img src="../images/m3/pgadmin-profile-updated.png" alt="pgAdmin shows the updated name and phone" width="100%"></p>

Riders update their name and phone, read their ride history and see their totals: rides taken, kilometres ridden, CO2 saved and calories burned.

### 11. Security in practice

<p align="center">
  <img src="../images/m3/rider-on-admin-route-403.png" alt="A rider adding a station is refused with 403" width="49%">
  <img src="../images/m3/device-key-wrong-401.png" alt="A wrong device key is refused with 401" width="49%">
</p>

A rider calling an admin route gets `403`. A device with the wrong key gets `401`, and so does any request with a missing or expired token.

## Testing

<p align="center"><img src="../images/m3/postman-runner-all-green.png" alt="Postman Collection Runner with every request passing" width="100%"></p>

The [Postman collection](../../postman/PedalUpAPI.postman_collection.json) holds 39 requests in eight folders, one per module. The login requests save their tokens into collection variables, adding a bike saves its id and QR code, and unlocking saves the ride id, so the whole collection runs top to bottom with no manual steps.

<p align="center"><img src="../images/m3/newman-summary.png" alt="Newman summary: 39 requests, 59 assertions, none failed" width="60%"></p>

The same collection run from the command line with Newman, on a freshly seeded database: 39 requests, 59 assertions, none failed.

The collection checks failures as carefully as successes. It confirms that a missing token, a rider on an admin route, an admin trying to unlock, a fake QR code, a second unlock, a second end of the same ride, a wrong device key, an impossible location and a full station are all refused with the correct code.

## API reference

| Method | Endpoint | Access | Purpose | Story |
|:-:|---|:-:|---|:-:|
| `POST` | `/api/auth/register` | public | Create a rider account with a GIU email | US-001 |
| `POST` | `/api/auth/login` | public | Log in and receive a token | US-003 |
| `GET` | `/api/users/me` | token | Own profile | US-021 |
| `PATCH` | `/api/users/me` | rider | Update name and phone | US-021 |
| `GET` | `/api/users/me/stats` | rider | Distance, CO2 saved and calories | US-021 |
| `GET` | `/api/stations` | token | Stations with free bikes and docks | US-004 |
| `POST` | `/api/stations` | admin | Add a station and its docks | US-022 |
| `GET` | `/api/bikes` | token | List and filter bikes | US-005 |
| `POST` | `/api/bikes` | admin | Register a bike and its QR code | US-023 |
| `PATCH` | `/api/bikes/:id/status` | admin | Maintenance or available | US-023 |
| `POST` | `/api/bikes/:id/unlock` | rider | Scan, unlock and start the ride | US-006 |
| `GET` | `/api/bikes/:id/lock-status` | device | Lock asks whether to open | US-006 |
| `POST` | `/api/bikes/:id/location` | device | Bike reports its position | US-026 |
| `GET` | `/api/bikes/:id/location` | token | Last known position | US-026 |
| `POST` | `/api/rentals/:id/end` | rider | Dock, lock and close the ride | US-011 |
| `GET` | `/api/rentals/history` | rider | Own past rides | US-021 |
| `POST` | `/api/reports` | rider | Report a damaged bike | US-018 |
| `GET` | `/api/reports` | admin | All reports | US-027 |
| `GET` | `/api/admin/stats` | admin | Fleet summary | US-025, US-026 |

Responses use `200` and `201` for success, `400` for bad input, `401` for a missing token or device key, `403` for a role that is not allowed, `404` for something that does not exist and `409` for a conflict such as a bike already in use or a full station.

## Run it yourself

You need Node.js 18 or newer, PostgreSQL with pgAdmin, and Postman.

1. **Create the database.** Make an empty database called `smart_bike_rental` and run the scripts in [`schema/`](../../schema) in this order: `01_create_tables.sql`, `02_constraints_indexes.sql`, `03_seed_data.sql`, `04_milestone3_changes.sql` and `test_passwords.sql`.
2. **Configure.** Copy `.env.example` to `.env` and put your PostgreSQL password into `DATABASE_URL`. Keep `DEVICE_KEY=bike-device-key-123`, which the Postman collection uses.
3. **Start the API.**

   ```bash
   npm install
   npm run dev
   ```

   The terminal prints `API on :3000`, and `http://localhost:3000/api/health` answers `{"status":"ok"}`.
4. **Run the tests.** Import the collection into Postman and click **Run**, or run `newman run postman/PedalUpAPI.postman_collection.json`. Reset the database first, so every request starts from the seed data.

The seed data includes a rider, `rider01@giu.example` with password `Rider123!`, and an admin, `admin1@bikes.example` with password `Admin123!`.

> [!IMPORTANT]
> `.env` holds the database password and the token secret. It is listed in `.gitignore` and is never committed.

## Changes to the database

The API needed six columns that Milestone 2 did not have. [`04_milestone3_changes.sql`](../../schema/04_milestone3_changes.sql) adds them to the existing tables, without changing or removing anything already there.

1. `bikes.lock_state` tells the lock whether to open.
2. `riders.full_name` and `riders.phone` hold the profile details.
3. `sessions.distance_km`, `co2_saved_g` and `calories_burned` store the result of every ride.

---

<p align="center">Previous: <a href="../milestone-2/README.md"><b>Milestone 2, Database design</b></a> &nbsp;&nbsp;·&nbsp;&nbsp; Back to the <a href="../../README.md"><b>Overview</b></a></p>
