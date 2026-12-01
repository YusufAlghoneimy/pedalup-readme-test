<h1 align="center">PedalUp · Smart Bike Rental App</h1>

<p align="center">
  A bike rental service for the GIU campus: riders unlock bikes with a QR code, ride inside the campus area and return them to any station.<br>
  CSEN303 Software Engineering · German International University · Team Better Call Claude
</p>

<p align="center">
  <a href="README.md"><img alt="Overview" src="https://img.shields.io/badge/Overview-24292f?style=for-the-badge"></a>
  <a href="docs/milestone-1/README.md"><img alt="Milestone 1" src="https://img.shields.io/badge/Milestone%201-d0d7de?style=for-the-badge"></a>
  <a href="docs/milestone-2/README.md"><img alt="Milestone 2" src="https://img.shields.io/badge/Milestone%202-d0d7de?style=for-the-badge"></a>
  <a href="docs/milestone-3/README.md"><img alt="Milestone 3" src="https://img.shields.io/badge/Milestone%203-d0d7de?style=for-the-badge"></a>
</p>

<p align="center">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-22-555555?style=flat&logo=nodedotjs&logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express-5-555555?style=flat&logo=express&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-18-555555?style=flat&logo=postgresql&logoColor=white">
  <img alt="JWT" src="https://img.shields.io/badge/Auth-JWT-555555?style=flat&logo=jsonwebtokens&logoColor=white">
  <img alt="Postman" src="https://img.shields.io/badge/Tested%20with-Postman-555555?style=flat&logo=postman&logoColor=white">
</p>

## About the project

GIU students and staff sign up with their university email, find a station on the map and scan the QR code on a bike to unlock it. The ride is billed per minute, may last up to one hour before a higher rate applies, and must stay inside the allowed campus area. Bikes are returned to a free dock at any of the five stations. Admins manage stations, bikes, areas and maintenance, and the operating company sets prices and follows usage.

The project is delivered in milestones. Each milestone has its own page; use the buttons above to move between them.

## Milestones

| Milestone | Focus | Main deliverables |
|:---:|---|---|
| [**1**](docs/milestone-1/README.md) | Requirements | Client meeting notes, 30 user stories with acceptance criteria, traceability, UI wireframes |
| [**2**](docs/milestone-2/README.md) | Database design | ERD in crow's foot notation, PostgreSQL schema, constraints and seed data |
| [**3**](docs/milestone-3/README.md) | Backend API | Node.js and Express REST API with JWT security, 19 endpoints, Postman test collection |

## System overview

```mermaid
flowchart LR
    R["Rider app"] -->|"HTTPS + JWT"| API
    A["Admin dashboard"] -->|"HTTPS + JWT"| API
    D["Bike lock and GPS"] -->|"x-device-key"| API
    subgraph API["Express API"]
        direction TB
        M["Middleware<br>authenticate · authorize · deviceAuth"] --> C["Controllers"] --> S["Services"]
    end
    S -->|"SQL"| DB[("PostgreSQL<br>smart_bike_rental")]
```

## Team

| # | Name | Student ID |
|:-:|---|:-:|
| 01 | Omar Khalaf | 16007086 |
| 02 | Yahia Amr | 16010064 |
| 03 | Yusuf Sherif | 16009152 |
| 04 | Ziad Bahaa | 16009255 |
| 05 | Ahmed Mohamed | 16020371 |
| 06 | Aley Shaheer | 16005419 |
| 07 | Yusuf Osama | 16009255 |
| 08 | Omar Khashaba | 16002667 |

## Repository layout

```text
pedalup/
├── README.md                  this page
├── docs/
│   ├── milestone-1/           requirements and user stories
│   ├── milestone-2/           ERD and database design
│   ├── milestone-3/           backend API
│   └── images/                screenshots and diagrams
├── schema/                    SQL scripts, run in numeric order
├── src/                       Express API source
├── postman/                   Postman test collection
├── package.json
└── .env.example               configuration template
```

## Quick start

```bash
npm install
cp .env.example .env      # set your PostgreSQL password
npm run dev               # API on http://localhost:3000/api
```

The database must be created first. The full setup is described on the [Milestone 3](docs/milestone-3/README.md#getting-started) page.
