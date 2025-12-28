# Kliniqueue - System Documentation

A comprehensive hospital queue management system built with modern web technologies.

---

## Table of Contents

1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [System Architecture](#system-architecture)
4. [Database Schema](#database-schema)
5. [Authentication Flow](#authentication-flow)
6. [User Roles & Permissions](#user-roles--permissions)
7. [Patient Journey](#patient-journey)
8. [Admin Operations](#admin-operations)
9. [API Reference](#api-reference)
10. [Getting Started](#getting-started)

---

## Overview

Kliniqueue is a full-stack hospital patient registration and queue management system. It provides:

- **Front-Office**: Patient-facing interface for registration, booking, and queue monitoring
- **Back-Office**: Admin interface for managing clinics, staff, and queues
- **Multi-Clinic Support**: One system can manage multiple clinics/hospitals

### Key Features

| Feature | Description |
|---------|-------------|
| Patient Registration | Self-service registration with auto-generated Medical Record ID |
| Dual Authentication | Patients login with RM ID + DOB, Staff login with Email + Password |
| Booking Wizard | Multi-step appointment booking (Clinic → Poli → Doctor → Date → Payment) |
| Live Queue | Real-time queue status with auto-refresh |
| Queue Management | Staff can call next patient and mark appointments complete |
| Forgot RM ID | Patients can recover their Medical Record ID using NIK + Phone |

---

## Technology Stack

```
┌─────────────────────────────────────────────────────────┐
│                      FRONTEND                           │
│  Next.js 16 (App Router) + React 19 + TypeScript        │
│  Tailwind CSS + Pastel Neo-brutalism Design             │
├─────────────────────────────────────────────────────────┤
│                      BACKEND                            │
│  Next.js API Routes (Server Components)                 │
│  NextAuth v5 (Authentication)                           │
│  CASL (Authorization)                                   │
├─────────────────────────────────────────────────────────┤
│                      DATABASE                           │
│  MySQL + Drizzle ORM                                    │
└─────────────────────────────────────────────────────────┘
```

### Dependencies

| Package | Purpose |
|---------|---------|
| `next` | React framework with App Router |
| `drizzle-orm` | Type-safe ORM for MySQL |
| `next-auth` | Authentication (v5 beta) |
| `@casl/ability` | Role-based access control |
| `lucide-react` | Icon library |
| `date-fns` | Date manipulation |
| `zod` | Schema validation |
| `uuid` | Unique ID generation |

---

## System Architecture

### Directory Structure

```
kliniqueue/
├── src/
│   ├── app/
│   │   ├── (front-office)/          # Patient pages (uses front-office layout)
│   │   │   ├── page.tsx             # Home/Landing
│   │   │   ├── daftar/              # Patient Registration
│   │   │   ├── klinik/              # Clinic Selection
│   │   │   ├── booking/             # Booking Wizard
│   │   │   │   ├── [clinicId]/      # Poli Selection
│   │   │   │   └── [clinicId]/[poliId]/ # Doctor & Schedule Selection
│   │   │   ├── antrian/             # Live Queue View
│   │   │   ├── riwayat/             # Appointment History
│   │   │   ├── lupa-id/             # Forgot RM ID
│   │   │   └── layout.tsx           # Front-office layout
│   │   │
│   │   ├── (back-office)/           # Admin pages (uses back-office layout)
│   │   │   ├── admin/
│   │   │   │   ├── page.tsx         # Admin Dashboard
│   │   │   │   ├── clinics/         # Clinic Management
│   │   │   │   └── appointments/    # Queue Management
│   │   │   └── layout.tsx           # Back-office layout
│   │   │
│   │   ├── api/                     # API Routes
│   │   │   ├── auth/[...nextauth]/  # NextAuth handlers
│   │   │   ├── patients/
│   │   │   │   ├── register/        # Patient registration
│   │   │   │   └── lookup/          # RM ID lookup
│   │   │   ├── appointments/        # Appointment CRUD
│   │   │   ├── queue/               # Queue status
│   │   │   └── admin/               # Admin endpoints
│   │   │
│   │   ├── login/                   # Login page (outside layouts)
│   │   ├── layout.tsx               # Root layout
│   │   └── globals.css              # Design system
│   │
│   ├── db/
│   │   ├── schema.ts                # Drizzle schema definitions
│   │   └── index.ts                 # Database connection
│   │
│   ├── lib/
│   │   ├── auth.ts                  # NextAuth configuration
│   │   └── ability.ts               # CASL permissions
│   │
│   ├── components/
│   │   └── providers.tsx            # Session provider
│   │
│   └── types/
│       └── next-auth.d.ts           # NextAuth type extensions
│
├── scripts/
│   └── seed.ts                      # Database seeder
│
├── drizzle.config.ts                # Drizzle configuration
└── package.json
```

---

## Database Schema

### Entity Relationship Diagram

```
┌─────────────┐     ┌─────────────────┐     ┌─────────────┐
│   clinics   │────<│    employees    │>────│    users    │
└─────────────┘     └─────────────────┘     └─────────────┘
       │                    │                      │
       │                    │                      │
       ▼                    ▼                      ▼
┌─────────────┐     ┌─────────────────┐     ┌─────────────┐
│    polies   │     │ employee_types  │     │  patients   │
└─────────────┘     └─────────────────┘     └─────────────┘
       │                    │                      │
       ├────────────────────┘                      │
       │                                           │
       ▼                                           │
┌─────────────────────────────────────────────────┐│
│                   schedules                      ││
└─────────────────────────────────────────────────┘│
       │                                           │
       ▼                                           │
┌─────────────────────────────────────────────────┐│
│                  appointments                   │<┘
└─────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────┐
│                     queues                       │
└─────────────────────────────────────────────────┘
```

### Tables Description

| Table | Description |
|-------|-------------|
| `clinics` | Hospital/clinic master data |
| `employee_types` | Types of employees (Doctor, Nurse, Admin) |
| `users` | Authentication accounts for all users |
| `patients` | Patient personal data + Medical Record ID |
| `employees` | Staff members linked to clinics |
| `polies` | Polyclinics/departments within clinics |
| `schedules` | Doctor schedules (day, time, max patients) |
| `appointments` | Patient bookings with queue numbers |
| `queues` | Daily queue tracking per poli |

---

## Authentication Flow

### Patient Authentication (RM ID + Date of Birth)

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Patient   │    │  Login Page │    │  NextAuth   │    │  Database   │
└──────┬──────┘    └──────┬──────┘    └──────┬──────┘    └──────┬──────┘
       │                  │                  │                  │
       │  Enter RM ID     │                  │                  │
       │  + DOB           │                  │                  │
       │─────────────────>│                  │                  │
       │                  │                  │                  │
       │                  │  Credentials     │                  │
       │                  │─────────────────>│                  │
       │                  │                  │                  │
       │                  │                  │  Find patient    │
       │                  │                  │  by RM ID        │
       │                  │                  │─────────────────>│
       │                  │                  │                  │
       │                  │                  │<─────────────────│
       │                  │                  │  Patient data    │
       │                  │                  │                  │
       │                  │                  │  Verify DOB      │
       │                  │                  │  Create JWT      │
       │                  │<─────────────────│                  │
       │                  │  Session token   │                  │
       │<─────────────────│                  │                  │
       │  Redirect to /   │                  │                  │
```

### Staff Authentication (Email + Password)

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│    Staff    │    │  Login Page │    │  NextAuth   │    │  Database   │
└──────┬──────┘    └──────┬──────┘    └──────┬──────┘    └──────┬──────┘
       │                  │                  │                  │
       │  Switch to       │                  │                  │
       │  Staff mode      │                  │                  │
       │─────────────────>│                  │                  │
       │                  │                  │                  │
       │  Enter Email     │                  │                  │
       │  + Password      │                  │                  │
       │─────────────────>│                  │                  │
       │                  │                  │                  │
       │                  │  Credentials     │                  │
       │                  │─────────────────>│                  │
       │                  │                  │                  │
       │                  │                  │  Find user       │
       │                  │                  │  + employee      │
       │                  │                  │─────────────────>│
       │                  │                  │                  │
       │                  │                  │<─────────────────│
       │                  │                  │  User + clinic   │
       │                  │                  │                  │
       │                  │                  │  Verify password │
       │                  │                  │  Create JWT      │
       │                  │<─────────────────│                  │
       │<─────────────────│  Session token   │                  │
       │  Redirect to     │                  │                  │
       │  /admin          │                  │                  │
```

---

## User Roles & Permissions

| Role | Permissions |
|------|-------------|
| `super_admin` | Manage all clinics, all data |
| `clinic_admin` | Manage own clinic's employees, polies, schedules |
| `employee` | Manage queue, view appointments |
| `patient` | Create appointments, view own history |

### CASL Ability Matrix

| Action | Resource | super_admin | clinic_admin | employee | patient |
|--------|----------|:-----------:|:------------:|:--------:|:-------:|
| manage | Clinic | ✓ | own | - | - |
| manage | Employee | ✓ | own clinic | - | - |
| manage | Poli | ✓ | own clinic | - | - |
| manage | Schedule | ✓ | own clinic | - | - |
| read | Appointment | ✓ | own clinic | own clinic | own |
| create | Appointment | - | - | - | ✓ |
| update | Queue | ✓ | own clinic | own clinic | - |

---

## Patient Journey

### 1. Registration Flow

```
┌───────────────┐      ┌───────────────┐      ┌───────────────┐
│    /daftar    │ ───> │   Fill Form   │ ───> │  Generate RM  │
│  Registration │      │  NIK, Name,   │      │  RM-2024-XXXX │
│     Page      │      │  DOB, Phone   │      │   Display ID  │
└───────────────┘      └───────────────┘      └───────────────┘
                                                      │
                                                      ▼
                                              ┌───────────────┐
                                              │   Save RM ID  │
                                              │   for Login   │
                                              └───────────────┘
```

### 2. Booking Flow

```
Step 1: Select Clinic     Step 2: Select Poli      Step 3: Select Schedule
┌───────────────────┐     ┌───────────────────┐     ┌───────────────────┐
│  /klinik          │     │  /booking/{id}    │     │  /booking/{id}/{p}│
│                   │     │                   │     │                   │
│  ┌─────────────┐  │     │  ┌─────────────┐  │     │  ┌─────────────┐  │
│  │ RS Sehat    │──┼────>│  │ Poli Umum   │──┼────>│  │ dr. Ahmad   │  │
│  │ Sentosa     │  │     │  ├─────────────┤  │     │  │ Senin-Jumat │  │
│  └─────────────┘  │     │  │ Poli Gigi   │  │     │  │ 08:00-12:00 │  │
│  ┌─────────────┐  │     │  ├─────────────┤  │     │  └─────────────┘  │
│  │ Klinik XYZ  │  │     │  │ Poli Anak   │  │     │                   │
│  └─────────────┘  │     │  └─────────────┘  │     │  Select Date &    │
│                   │     │                   │     │  Payment Type     │
└───────────────────┘     └───────────────────┘     └───────────────────┘
                                                            │
                                                            ▼
                              Step 4: Confirmation    Step 5: Success
                              ┌───────────────────┐   ┌───────────────────┐
                              │  Review Details   │   │  Queue Number: 5  │
                              │                   │   │                   │
                              │  Doctor: dr.Ahmad │──>│  Save this number │
                              │  Date: 28 Dec     │   │  for your visit!  │
                              │  Time: 08:00-12:00│   │                   │
                              │  Payment: BPJS    │   │  [View Queue]     │
                              └───────────────────┘   └───────────────────┘
```

### 3. Queue Monitoring

```
┌─────────────────────────────────────────────────────────────┐
│                       /antrian                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│         ┌─────────────────────────────────┐                 │
│         │       ANTRIAN SAAT INI          │                 │
│         │                                 │                 │
│         │            [ 3 ]                │                 │
│         │                                 │                 │
│         │     Poli Umum - RS Sehat       │                 │
│         └─────────────────────────────────┘                 │
│                                                             │
│         ┌─────────────────────────────────┐                 │
│         │       Nomor Antrian Anda        │                 │
│         │                                 │                 │
│         │            [ 5 ]                │                 │
│         │                                 │                 │
│         │     ┌───────────────────┐       │                 │
│         │     │ 2 antrian lagi    │       │                 │
│         │     └───────────────────┘       │                 │
│         │                                 │                 │
│         │     Estimasi: ~20 menit         │                 │
│         └─────────────────────────────────┘                 │
│                                                             │
│         Auto-refresh setiap 30 detik                        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Admin Operations

### Queue Management Flow

```
┌─────────────────────────────────────────────────────────────┐
│              /admin/appointments                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────┐  ┌─────────────────────────┐   │
│  │  POLI UMUM              │  │  POLI GIGI              │   │
│  │                         │  │                         │   │
│  │  Current: [ 3 ]         │  │  Current: [ 1 ]         │   │
│  │                         │  │                         │   │
│  │  [Call Next] ─────────┐ │  │  [Call Next]            │   │
│  │                       │ │  │                         │   │
│  │  Waiting:             │ │  │  Waiting:               │   │
│  │  ┌─────────────────┐  │ │  │  ┌─────────────────┐    │   │
│  │  │ 4 │ Ahmad (BPJS)│  │ │  │  │ 2 │ Siti (Umum) │    │   │
│  │  ├─────────────────┤  │ │  │  └─────────────────┘    │   │
│  │  │ 5 │ Budi (Umum) │  │ │  │                         │   │
│  │  └─────────────────┘  │ │  └─────────────────────────┘   │
│  └─────────────────────────┘                                │
│                              │                               │
│                              ▼                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  When "Call Next" clicked:                            │  │
│  │  1. Current number increments (3 → 4)                 │  │
│  │  2. Patient #4 status changes to "in_progress"        │  │
│  │  3. Patient sees "GILIRAN ANDA!" on /antrian          │  │
│  │  4. Staff can mark complete with [✓] button           │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## API Reference

### Patient APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/patients/register` | Register new patient, returns RM ID |
| POST | `/api/patients/lookup` | Find RM ID by NIK + Phone |

### Appointment APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/appointments` | Create new appointment |
| GET | `/api/appointments` | Get patient's appointments |

### Queue APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/queue?appointmentId=` | Get queue status |

### Admin APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/clinics` | List all clinics |
| POST | `/api/admin/clinics` | Create clinic |
| PUT | `/api/admin/clinics/{id}` | Update clinic |
| DELETE | `/api/admin/clinics/{id}` | Soft delete clinic |
| GET | `/api/admin/appointments?date=` | Get day's appointments |
| POST | `/api/admin/appointments/call-next` | Call next queue number |
| POST | `/api/admin/appointments/{id}/complete` | Mark complete |

---

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- MySQL 8.0+

### Installation

```bash
# Clone and install
cd kliniqueue
bun install

# Configure environment
cp .env.example .env
# Edit .env with your MySQL credentials

# Push schema to database
bun run db:push

# Seed sample data
bun run db:seed

# Start development server
bun dev
```

### Environment Variables

```env
DATABASE_URL=mysql://user:password@localhost:3306/kliniqueue
AUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000
```

### Test Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@kliniqueue.com | admin123 |
| Clinic Admin | admin@sehatsentosa.com | admin123 |

---

## Design System

### Pastel Neo-brutalism

The UI follows a **Pastel Neo-brutalism** aesthetic:

- **Borders**: 3px solid black
- **Shadows**: Hard shadows (4px offset, no blur)
- **Border Radius**: 12px
- **Colors**: Soft pastel palette

### Color Palette

| Name | Hex | Usage |
|------|-----|-------|
| Mint | `#B5EAD7` | Success, confirmations |
| Pink | `#FFB7B2` | Errors, alerts |
| Yellow | `#FFF5BA` | Warnings, highlights |
| Periwinkle | `#C7CEEA` | Primary actions, staff UI |
| Lavender | `#DCD3FF` | Secondary elements |
| Peach | `#FFDAC1` | Payment type "Umum" |
| Sage | `#E2F0CB` | Completed status |
| Cream | `#FFFEF0` | Background |

### CSS Classes

```css
.brutal-card    /* Card with border + shadow */
.brutal-btn     /* Button with border + shadow */
.brutal-input   /* Input field */
.brutal-badge   /* Status badge */
.queue-number   /* Large queue number display */
```

---

## Future Enhancements

- [ ] SMS/WhatsApp notifications when queue number approaches
- [ ] Doctor profiles with photos and ratings
- [ ] Prescription management
- [ ] Medical history records
- [ ] Multi-language support (ID/EN)
- [ ] PWA for mobile app-like experience
- [ ] Analytics dashboard for clinic admins
- [ ] Integration with payment gateways

---

*Built with ❤️ using Next.js, Drizzle ORM, and Pastel Neo-brutalism design*
