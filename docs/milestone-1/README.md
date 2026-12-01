<h1 align="center">Milestone 1 · Requirements and User Stories</h1>

<p align="center">From a client interview to a prioritised product backlog of 30 user stories.</p>

<p align="center">
  <a href="../../README.md"><img alt="Overview" src="https://img.shields.io/badge/Overview-d0d7de?style=for-the-badge"></a>
  <a href="../../docs/milestone-1/README.md"><img alt="Milestone 1" src="https://img.shields.io/badge/Milestone%201-24292f?style=for-the-badge"></a>
  <a href="../../docs/milestone-2/README.md"><img alt="Milestone 2" src="https://img.shields.io/badge/Milestone%202-d0d7de?style=for-the-badge"></a>
  <a href="../../docs/milestone-3/README.md"><img alt="Milestone 3" src="https://img.shields.io/badge/Milestone%203-d0d7de?style=for-the-badge"></a>
</p>

## Summary

The team interviewed the client, the course doctor acting as Product Owner, wrote the requirements and user stories by hand, compared them with an AI draft, and merged both into one final backlog. Every story carries a priority and acceptance criteria, and is traced back to the client meeting.

| Aspect | Details |
|---|---|
| **Client** | Course doctor, acting as Product Owner |
| **Roles** | Rider, Admin, Company |
| **Backlog** | 30 user stories: 21 Rider, 7 Admin, 2 Company |
| **Priorities** | 20 Must, 8 Should, 2 Could |
| **Deadline** | 10 October 2026 |

## How the backlog was built

| Step | What was done | Result |
|:-:|---|---|
| 1 | Client meeting with 15 prepared questions | Meeting notes, key numbers, team assumptions marked separately |
| 2 | Requirements written by the team, then by AI | Requirements comparison report with an adopt, keep or reject decision per point |
| 3 | User stories written by hand | 15 team stories |
| 4 | User stories drafted by AI and compared | User story comparison report |
| 5 | Team review | Final backlog of 30 stories with acceptance criteria |
| 6 | Traceability and screen map | Every story linked to the meeting, plus a Figma prompt and wireframes |

## What the client asked for

| Item | Value | Source |
|---|---|---|
| Users | GIU students and staff only | Client |
| Stations | 3 inside GIU, 2 at the monorail | Client |
| Unlocking | QR code on the bike | Client |
| Pricing | Per minute, maximum ride 1 hour, then a higher rate | Client |
| Allowed area | Green area only; entering the red area blocks the rider for a set time | Client |
| Low bike alert | Fewer than 5 bikes at a station | Client |
| Service hours | 7 AM to 10 PM | Client |
| Full station | Nearest station with free docks, up to 5 extra minutes free | Team assumption |
| Unlock time | 3 seconds or less | Team assumption |

## Product backlog

<details>
<summary><b>All 30 user stories</b></summary>
<br>

| ID | Role | Priority | Story |
|:-:|:-:|:-:|---|
| US-001 | Rider | Must | Register with my GIU email |
| US-002 | Rider | Must | Upload my university ID |
| US-003 | Rider | Must | Log in and reset my password |
| US-004 | Rider | Must | See stations on Google Maps |
| US-005 | Rider | Should | View bike details |
| US-006 | Rider | Must | Unlock a bike with its QR code |
| US-007 | Rider | Could | Type the bike number |
| US-008 | Rider | Must | Follow my ride session |
| US-009 | Rider | Must | Ride past the 1 hour limit |
| US-010 | Rider | Must | Stay inside the allowed area |
| US-011 | Rider | Must | Return a bike to a station |
| US-012 | Rider | Should | Find a free dock when a station is full |
| US-013 | Rider | Must | Pay for my minutes |
| US-014 | Rider | Must | Choose how I pay |
| US-015 | Rider | Should | Subscribe to a plan |
| US-016 | Rider | Should | Get a frequent rider discount |
| US-017 | Rider | Could | Get a referral discount |
| US-018 | Rider | Must | Report a problem |
| US-019 | Rider | Should | Receive notifications |
| US-020 | Rider | Should | Ask the chatbot |
| US-021 | Rider | Should | Manage my profile |
| US-022 | Admin | Must | Manage stations |
| US-023 | Admin | Must | Manage bikes |
| US-024 | Admin | Must | Review rider IDs |
| US-025 | Admin | Must | Get low bike alerts |
| US-026 | Admin | Must | Track bikes on Google Maps |
| US-027 | Admin | Must | Plan maintenance and handle reports |
| US-028 | Admin | Must | Manage areas and blocks |
| US-029 | Company | Should | View usage and revenue |
| US-030 | Company | Must | Set prices and discounts |

</details>

The full acceptance criteria for each story are in the Milestone 1 submission document.

## Wireframes

Low fidelity reference screens for each role. The labels under each screen name the user stories it covers.

<table>
  <tr>
    <td width="50%" align="center"><img src="../images/m1/wireframe-rider-1.png" alt="Rider screens: sign up, ID upload, map, station, unlock and ride session"></td>
    <td width="50%" align="center"><img src="../images/m1/wireframe-rider-2.png" alt="Rider screens: red area alert, return, payment, plans, menu and chatbot"></td>
  </tr>
  <tr>
    <td align="center"><sub>Rider app: sign up, ID upload, map, unlock and ride session</sub></td>
    <td align="center"><sub>Rider app: area alert, return, payment, plans and chatbot</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="50%" align="center"><img src="../images/m1/wireframe-admin.png" alt="Admin screens: stations and bikes, ID review, live map, maintenance"></td>
    <td width="50%" align="center"><img src="../images/m1/wireframe-admin-company.png" alt="Admin areas and blocks, Company dashboard and pricing"></td>
  </tr>
  <tr>
    <td align="center"><sub>Admin area: stations, ID review, live map and maintenance</sub></td>
    <td align="center"><sub>Admin areas and blocks, Company dashboard and pricing</sub></td>
  </tr>
</table>

## Next

The backlog is the input for [Milestone 2](../milestone-2/README.md), where every Must story is covered by the database design.
