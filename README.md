# Smart Church Audio & Inventory Management System

Starter capstone application using a React interface, Spring Boot REST API, Flyway migrations, and MySQL. The implemented milestone slice supports adding and updating equipment, availability status, maintenance flags, and auditable check-in/check-out transactions.

## Run locally

Requirements: Java 17+, Maven 3.9+, Node 22+, npm, and Docker.

1. Start MySQL: `docker compose up -d mysql` (or start your locally installed MySQL service).
2. Set `APP_ADMIN_EMAIL`, `APP_ADMIN_PASSWORD` (minimum 12 characters), and a random `JWT_SECRET` (minimum 32 characters) before the first API start.
3. Start the API: `cd backend && mvn spring-boot:run`.
4. In another terminal, copy `.env.example` to `.env.local`, then run `npm install && npm run dev`.
5. Open `http://127.0.0.1:5173` and sign in with the administrator account.

The UI calls `http://localhost:8080/api` by default. Override it with `NEXT_PUBLIC_API_URL`. Database and allowed frontend origin values can be overridden with `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and `FRONTEND_ORIGIN`.

## Database design

- `categories`: normalized equipment classification.
- `equipment`: unique asset/serial identifiers, location, condition, and authoritative status.
- `inventory_transactions`: immutable check-in/check-out audit trail linked to equipment and the signed-in user who recorded it.
- `app_users`: BCrypt password hashes, roles, and active/inactive account status.

Flyway owns schema changes in `backend/src/main/resources/db/migration`; Hibernate validates rather than modifying the schema.

## Core API

- `POST /api/auth/login` (public)
- `GET /api/auth/me` (signed-in users)
- `GET /api/equipment` and check-in/check-out (both roles)
- `POST /api/equipment` and `PUT /api/equipment/{id}` (Administrator only)
- `GET`, `POST`, and `PATCH /api/users` (Administrator only)

The API uses stateless JWT bearer authentication. Administrators create and deactivate accounts and assign the `ADMIN` or `USER` role. Regular users can view/search inventory and record check-in/check-out transactions, but cannot modify asset records or manage accounts. For production, serve both applications over HTTPS and replace every development secret.

## QR code scanning

Select **Scan QR code** beside the inventory search field and allow camera access. The scanner accepts a QR code containing either a plain asset tag such as `AUD-001` or a URL whose `assetTag` query parameter identifies the asset. When the code is recognized, the inventory list is filtered to the matching record. A manual asset-tag field is available when a camera is unavailable. Camera scanning requires `localhost` during development or HTTPS when hosted.
