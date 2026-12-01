<p align="center"><img src="docs/assets/banner-overview.png" alt="PedalUp" width="100%"></p>

<p align="center">
  <a href="README.md"><img src="docs/assets/nav-overview-active.png" alt="Overview" width="160"></a>
  <a href="docs/milestone-1/README.md"><img src="docs/assets/nav-milestone-1.png" alt="Milestone 1" width="160"></a>
  <a href="docs/milestone-2/README.md"><img src="docs/assets/nav-milestone-2.png" alt="Milestone 2" width="160"></a>
  <a href="docs/milestone-3/README.md"><img src="docs/assets/nav-milestone-3.png" alt="Milestone 3" width="160"></a>
</p>

<p align="center"><img src="docs/assets/stats-overview.png" alt="Key numbers" width="100%"></p>

<p align="center">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-22-7c3aed?style=flat-square&logo=nodedotjs&logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express-5-7c3aed?style=flat-square&logo=express&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-18-7c3aed?style=flat-square&logo=postgresql&logoColor=white">
  <img alt="JWT" src="https://img.shields.io/badge/Auth-JWT-7c3aed?style=flat-square&logo=jsonwebtokens&logoColor=white">
  <img alt="Postman" src="https://img.shields.io/badge/Tested%20with-Postman-7c3aed?style=flat-square&logo=postman&logoColor=white">
</p>

## What PedalUp does

PedalUp rents bikes to GIU students and staff. A rider signs up with a university email, picks a station on the map, scans the QR code on a bike and rides. Minutes are billed as they are used, a ride may last one hour before the higher rate starts, and the bike goes back into a free dock at any of the five stations. Admins keep the fleet running, and the operating company sets the prices.

The project is built in milestones. Each one has its own page, reachable from the buttons above.

## Three milestones

<p align="center">
  <a href="docs/milestone-1/README.md"><img src="docs/images/thumbs/milestone-1.png" alt="Milestone 1 wireframes" width="31%"></a>
  &nbsp;
  <a href="docs/milestone-2/README.md"><img src="docs/images/thumbs/milestone-2.png" alt="Milestone 2 ERD" width="31%"></a>
  &nbsp;
  <a href="docs/milestone-3/README.md"><img src="docs/images/thumbs/milestone-3.png" alt="Milestone 3 test run" width="31%"></a>
</p>

**[Milestone 1, Requirements.](docs/milestone-1/README.md)** A structured interview with the client, requirements written by the team and checked against an AI draft, and a final backlog of 30 user stories with acceptance criteria and wireframes.

**[Milestone 2, Database design.](docs/milestone-2/README.md)** A crow's foot ERD of 19 tables and the PostgreSQL scripts that build it, with constraints, indexes and seed data. Every Must story maps to at least one table.

**[Milestone 3, Backend API.](docs/milestone-3/README.md)** An Express API with JWT security and 19 endpoints, from sign up to unlocking a bike and ending the ride. A Postman collection of 39 requests proves it works.

## How the system fits together

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontSize':'16px','primaryColor':'#ede9fe','primaryBorderColor':'#7c3aed','primaryTextColor':'#1e1033','secondaryColor':'#f5f3ff','tertiaryColor':'#faf5ff','lineColor':'#8b5cf6','clusterBkg':'#f5f3ff','clusterBorder':'#a78bfa','edgeLabelBackground':'#f5f3ff','actorBkg':'#7c3aed','actorBorder':'#5b21b6','actorTextColor':'#ffffff','actorLineColor':'#a78bfa','signalColor':'#8b5cf6','signalTextColor':'#8b5cf6','labelBoxBkgColor':'#7c3aed','labelTextColor':'#ffffff','noteBkgColor':'#ede9fe','noteBorderColor':'#7c3aed','noteTextColor':'#1e1033','sequenceNumberColor':'#ffffff'}}}%%
flowchart LR
    R["Rider app"]:::client -->|"HTTPS + JWT"| MW
    A["Admin dashboard"]:::client -->|"HTTPS + JWT"| MW
    D["Bike lock and GPS"]:::client -->|"device key"| MW
    subgraph API["Express API"]
        direction LR
        MW["Middleware"] --> C["Controllers"] --> S["Services"]
    end
    S -->|"SQL"| DB[("PostgreSQL")]
    classDef default stroke-width:2px,font-weight:600;
    classDef client fill:#7c3aed,stroke:#5b21b6,color:#ffffff,stroke-width:2px,font-weight:600;
```

Riders and admins log in and send a token with every request. The lock and the GPS unit on each bike have no login, so they identify themselves with a shared device key. All three reach the same API, which is the only part of the system allowed to touch the database.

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
│   ├── images/                screenshots, diagrams, wireframes
│   └── assets/                banners and buttons for these pages
├── schema/                    SQL scripts, run in numeric order
├── src/                       Express API source
├── postman/                   Postman test collection
├── package.json
└── .env.example               configuration template
```

## Quick start

```bash
npm install
cp .env.example .env      # add your PostgreSQL password
npm run dev               # API on http://localhost:3000/api
```

Create the database first. The full setup is on the [Milestone 3 page](docs/milestone-3/README.md#run-it-yourself).
