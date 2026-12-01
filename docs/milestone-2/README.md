<h1 align="center">Milestone 2 · Database Design</h1>

<p align="center">An entity relationship diagram and a PostgreSQL schema that cover every Must story of the backlog.</p>

<p align="center">
  <a href="../../README.md"><img alt="Overview" src="https://img.shields.io/badge/Overview-d0d7de?style=for-the-badge"></a>
  <a href="../../docs/milestone-1/README.md"><img alt="Milestone 1" src="https://img.shields.io/badge/Milestone%201-d0d7de?style=for-the-badge"></a>
  <a href="../../docs/milestone-2/README.md"><img alt="Milestone 2" src="https://img.shields.io/badge/Milestone%202-24292f?style=for-the-badge"></a>
  <a href="../../docs/milestone-3/README.md"><img alt="Milestone 3" src="https://img.shields.io/badge/Milestone%203-d0d7de?style=for-the-badge"></a>
</p>

## Summary

| Aspect | Details |
|---|---|
| **Diagram** | Crow's foot notation, drawn in draw.io |
| **Size** | 19 tables, 32 relationships |
| **Database** | PostgreSQL, created by three SQL scripts |
| **Normal form** | Third normal form |

## Entity relationship diagram

<p align="center">
  <img src="../images/m2/erd.png" alt="ERD of the Smart Bike Rental App" width="100%">
</p>

<p align="center"><sub>Editable source: <a href="erd.drawio">erd.drawio</a>, open it at <a href="https://app.diagrams.net">app.diagrams.net</a></sub></p>

## Design decisions

| Decision | Reason |
|---|---|
| **One table per role** (`riders`, `admins`, `companies`) | Each role stores different data and has its own permissions |
| **Docks as their own table** | A station holds many docks, and a bike is parked in exactly one dock, which makes a full station easy to detect |
| **Rides are stored in `sessions`** | One row per ride links the rider, the bike, the start and end stations and the pricing rule in force |
| **Pricing kept in `pricing_rules`** | A price change creates a new rule with a start date, so past rides keep the price they were charged |
| **A payment applies at most one discount** | `payments.discount_id` resolves what would otherwise be a many to many relationship |
| **Naming** | Lowercase `snake_case`, plural table names, primary keys named `<table>_id` |
| **Time values** | Stored as timestamps with time zone, so the API and the database agree on durations |

## Schema scripts

| Script | Purpose |
|---|---|
| [`01_create_tables.sql`](../../schema/01_create_tables.sql) | All 19 tables in dependency order with primary keys, unique keys, defaults and all 32 foreign keys with their `ON DELETE` rules |
| [`02_constraints_indexes.sql`](../../schema/02_constraints_indexes.sql) | Business rule checks, partial unique indexes (one active ride per rider and per bike) and an index on every foreign key |
| [`03_seed_data.sql`](../../schema/03_seed_data.sql) | Sample rows for every table, so every relationship can be tested |

### Running the scripts

1. In pgAdmin, create an empty database named `smart_bike_rental`.
2. Open **Tools → Query Tool**.
3. Run `01`, then `02`, then `03` with **F5**.
4. Refresh **Schemas → public → Tables**. Nineteen tables are listed, and script `03` ends with a row count for each.

## Traceability

| Table | User stories |
|---|---|
| `riders` | US-001, US-002, US-003, US-017, US-021 |
| `admins` | US-022 to US-028 |
| `companies` | US-029, US-030 |
| `id_verifications` | US-002, US-024 |
| `notifications` | US-009, US-010, US-019, US-024 |
| `stations` | US-004, US-011, US-012, US-022 |
| `docks` | US-004, US-011, US-012 |
| `bikes` | US-005, US-006, US-007, US-023, US-026 |
| `station_alerts` | US-025 |
| `areas` | US-004, US-010, US-028 |
| `pricing_rules` | US-008, US-009, US-030 |
| `subscription_plans` | US-015, US-030 |
| `subscriptions` | US-015, US-021 |
| `sessions` | US-006, US-008, US-009, US-011, US-012, US-021 |
| `discounts` | US-016, US-017, US-030 |
| `payments` | US-013, US-014, US-016 |
| `blocks` | US-006, US-010, US-028 |
| `complaints` | US-018, US-027 |
| `maintenance_tasks` | US-026, US-027 |

US-020 (chatbot) and US-029 (dashboard) need no table of their own. The chatbot stores nothing, and the dashboard is computed from `sessions`, `payments` and `subscriptions`.

## Next

[Milestone 3](../milestone-3/README.md) builds the backend API on top of this schema and adds the columns the API needs.
