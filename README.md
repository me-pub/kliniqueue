# 🏥 Kliniqueue

A modern hospital queue management system built with Next.js 16, featuring a beautiful Pastel Neo-brutalism design.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![MySQL](https://img.shields.io/badge/MySQL-8-orange?logo=mysql)
![License](https://img.shields.io/badge/License-MIT-green)

## ✨ Features

- **Patient Self-Registration** - Auto-generated Medical Record ID (RM-YYYY-XXXX)
- **Dual Authentication** - Patients login with RM ID + DOB, Staff with Email + Password
- **Multi-Step Booking Wizard** - Clinic → Poli → Doctor → Date → Payment Type
- **Live Queue Display** - Real-time queue status with auto-refresh
- **Admin Dashboard** - Manage clinics, employees, schedules, and queues
- **Multi-Clinic Support** - One system, multiple hospitals/clinics
- **BPJS Integration** - Support for both general and BPJS payments

## 🚀 Quick Start

```bash
# Install dependencies
bun install

# Configure environment
cp .env.example .env
# Edit .env with your MySQL credentials

# Push database schema
bun run db:push

# Seed sample data
bun run db:seed

# Start development server
bun dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🔑 Test Accounts

| Role | Login | Password |
|------|-------|----------|
| Super Admin | admin@kliniqueue.com | admin123 |
| Clinic Admin | admin@sehatsentosa.com | admin123 |

> Patients register at `/daftar` and login with their RM ID + Date of Birth

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: MySQL + Drizzle ORM
- **Auth**: NextAuth v5
- **Authorization**: CASL
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## 📁 Project Structure

```
src/
├── app/
│   ├── (front-office)/    # Patient-facing pages
│   ├── (back-office)/     # Admin pages
│   ├── api/               # API routes
│   └── login/             # Authentication
├── db/
│   ├── schema.ts          # Database schema
│   └── index.ts           # Connection
├── lib/
│   ├── auth.ts            # NextAuth config
│   └── ability.ts         # CASL permissions
└── components/            # Shared components
```

## 📖 Documentation

See [DOCS.md](./DOCS.md) for detailed system documentation including:
- System architecture
- Database schema
- Authentication flows
- API reference
- User guides

## 🎨 Design

The UI follows a **Pastel Neo-brutalism** aesthetic:
- Bold 3px black borders
- Hard drop shadows
- Soft pastel colors
- 12px border radius

## 📜 License

This project is licensed under the MIT License with Attribution - see the [LICENSE](./LICENSE) file for details.

**⚠️ Attribution Requirement**: This software requires visible attribution to the original author (bayuaji13) in the footer of every page in all deployments.

---

Made with ❤️ by [bayuaji13](mailto:bayu.xiii@gmail.com)
