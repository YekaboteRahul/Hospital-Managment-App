# Verdant Care Hospital & Medical Center

A full-stack healthcare web application featuring a modern green medical interface, clinical departments and specialist directories, a guided symptom triage flow, a live conflict-aware appointment booking calendar, a patient health portal with interactive vitals and lab trend charts, and an administrative management console backed by Firebase Authentication and Cloud Firestore.

---

## Features

### Public Healthcare Experience
- **Hospital Homepage**: Hero showcase, quick slot finder, trust metrics, clinical department cards, lead specialists spotlight, imaging infrastructure overview, and patient stories.
- **Clinical Departments Directory**: Browse 9 hospital divisions with inpatient bed capacities, department chiefs, extensions, key interventions, and associated specialists.
- **Specialist Doctors Directory**: Filter physicians by name, specialty, clinical department, or patient rating, inspect full clinical bios, and jump straight into live booking.
- **Guided Symptom Check & Triage**: 3-step clinical screening flow covering body system selection, symptom & severity evaluation, emergency red-flag alerts, visit preparation checklists, and direct specialist matching.

### Live Appointment Booking & Calendar
- **Interactive Availability Calendar**: Displays clinic schedules by month and weekday, highlighting physician duty days and live open slot counts.
- **Conflict Prevention**: Uses atomic Firestore batch writes with a PII-free `bookedSlots` collection to lock reserved time windows in real time and release them upon cancellation or rescheduling.
- **Consultation Modes**: Supports both **In-Person Clinic** visits and **Telehealth Video** appointments with instant confirmation vouchers.

### Patient Health Portal
- **Appointments Management**: Track upcoming and past consultations, reschedule dates/time slots, or cancel visits directly.
- **Vitals & Diagnostic Trends**: Interactive Motion-animated SVG charts for **Blood Pressure (Systolic/Diastolic)**, **Resting Heart Rate**, and **Fasting Glucose** with timeframe filters (`7D`, `30D`, `6M`, `All`), clinical reference bands, point hover inspection, and vital logging persisted to Firestore.
- **Medical Reports Repository**: Upload, filter, inspect, download summaries, and delete lab tests, radiology reports, cardiology summaries, and prescriptions.
- **Health Profile**: Manage contact details, blood group, known allergies, and emergency contact information.
- **Strict Data Isolation**: Security rules ensure patients can read and write only their own appointments, vitals, reports, and profile records.

### Hospital Administration Console
- **KPI Overview**: Real-time counts for total bookings, confirmed visits, completed visits, active doctors, and estimated consultation volume.
- **Appointments Tracker**: Filter across all patient bookings by status, doctor, or patient search and update appointment statuses live.
- **Doctor Roster & Catalog Sync**: Add new physicians, toggle active/off-duty availability, and synchronize initial departments and doctors to Cloud Firestore.
- **Patient Directory**: Track registered patients, visit counts, and latest consultation dates.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling & Motion**: Tailwind CSS v4 (`@tailwindcss/vite`), Motion (`motion/react`), Lucide Icons
- **Typography**: Outfit (display), DM Sans (UI & body), IBM Plex Mono (tabular clinical metrics)
- **Backend & Persistence**: Firebase Authentication (Google Sign-In) & Cloud Firestore

---

## Cloud Firestore Data Model

- `users/{userId}` — Patient and staff user profiles
- `admins/{adminId}` — Administrator whitelist
- `doctors/{doctorId}` — Publicly readable physician directory (admin-managed writes)
- `departments/{deptId}` — Publicly readable clinical departments (admin-managed writes)
- `appointments/{appointmentId}` — Patient-isolated consultation bookings
- `bookedSlots/{slotId}` — PII-free calendar slot locks synchronized via atomic batch writes
- `reports/{reportId}` — Patient-isolated diagnostic and lab reports
- `vitals/{vitalId}` — Patient-isolated physiological measurements

Schema definitions and security rules are documented in `firebase-blueprint.json`, `firestore.rules`, and `security_spec.md`.

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- A configured Firebase project (`firebase-applet-config.json`) with Google Authentication and Cloud Firestore enabled

### Installation

```bash
npm install
```

### Environment Setup
Copy `.env.example` to `.env` if needed for custom environment variables, and ensure `firebase-applet-config.json` contains your Firebase web app configuration and `firestoreDatabaseId`.

### Development Server

```bash
npm run dev
```

The app runs on `http://localhost:3000`.

### Type Checking & Production Build

```bash
npm run lint
npm run build
```

---

## Security Notes

- Firestore rules enforce `request.auth != null`, strict owner checks (`patientId == request.auth.uid`), and role-based admin access.
- Before deploying broadly to production, review `firestore.rules` in your Firebase Console to confirm the rules and admin configuration match your deployment requirements.
