# Bookvia

Bookvia is a Spanish-language appointment booking app for a small service business. Customers can browse services, choose an available time, and submit a reservation with a deposit amount. Staff can review and update appointments in the admin panel.

![Bookvia booking page preview](public/bookvia-app.png)

## Features

- Service catalog with duration, price, and deposit details.
- Monthly calendar showing dates with available appointment times.
- Booking form with customer contact information and optional notes.
- Availability checks against business hours and existing appointments.
- Admin panel for reviewing appointments, updating status, recording deposits, and tracking reminders.

## Tech stack

- Next.js App Router and React
- TypeScript
- MUI Material components and theme
- Tailwind CSS utilities
- Supabase for services, business hours, and appointments
- pnpm for package management

## Getting started

### Requirements

- Node.js 18.18 or newer
- pnpm 11 (the project declares its package manager version)
- A Supabase project

### Configure Supabase

Create a local `.env.local` file in the project root with your Supabase project URL and anon key:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Apply [`supabase/migrations/20261208175217_create_booking_system.sql`](supabase/migrations/20261208175217_create_booking_system.sql) to the Supabase project. It creates the services, business hours, and appointments tables, along with example service and schedule data.

The current migration configures the app as a single-tenant, unauthenticated booking site. Its policies allow anonymous database access, and the admin panel has no sign-in gate.

### Install and run

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available commands

```bash
pnpm dev        # Start the development server
pnpm build      # Create a production build
pnpm start      # Serve the production build
pnpm lint       # Run ESLint
pnpm typecheck  # Run TypeScript checks
```

## Booking behavior

Available times are calculated from the configured business hours, service duration, and existing pending or confirmed appointments. The database migration also adds an exclusion constraint to prevent overlapping active appointments.

The app records the deposit amount and lets staff mark it as paid. Payment processing and automatic email or reminder delivery are not included; the admin panel can record that a reminder was sent.
