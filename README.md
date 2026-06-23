# Hallwise

Hallwise is a role-based hall management application for students, wardens, mess managers, and staff. This repository currently contains the secure foundation of the MVP: student onboarding, authentication, revocable database sessions, role-aware dashboards, and the initial PostgreSQL schema.

## Current milestone

- Public student registration with server-side validation
- Password hashing with bcrypt
- Database-backed sessions in secure HTTP-only cookies
- Protected, role-aware dashboard
- Initial data model for rooms, allocations, charges, payments, and grievances
- Privileged roles cannot be self-selected during registration

## Local setup

1. Create a PostgreSQL database.
2. Copy `.env.example` to `.env.local` and update `DATABASE_URL`.
3. Run the migration:

   ```powershell
   psql $env:DATABASE_URL -f database/001_initial_schema.sql
   ```

4. Install dependencies and start the app:

   ```powershell
   npm install
   npm run dev
   ```

Open `http://localhost:3000`.

## Account provisioning

Students may register themselves. Warden, mess manager, and staff accounts must be created by an authorized administrator. This is intentional: public users must never be able to grant themselves operational privileges.

Until an administration screen is built, create privileged users through a controlled database script or approved internal tool. Never store plain-text passwords; generate a bcrypt hash first.

## Architecture notes

- Next.js App Router and Route Handlers
- PostgreSQL through `pg`
- Monetary amounts stored as integer paise
- Opaque session tokens; only SHA-256 token hashes are stored in the database
- No Aadhaar or payment credentials are stored in this milestone

## Next milestones

1. Room inventory and allotment workflows
2. Charges, statements, and staff-entered payment records
3. Grievances and Action Taken Reports
4. Administrative account provisioning and audit logs
5. Email notifications and protected document uploads
6. Payment-provider integration, rate limiting, and account recovery
