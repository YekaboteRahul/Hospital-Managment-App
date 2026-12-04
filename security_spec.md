# Verdant Care Security Specification & Threat Model

## 1. Data Invariants
1. **Patient Data Isolation**: Patients can strictly create, read, update, or query only their own appointments (`patientId == request.auth.uid`) and medical reports (`patientId == request.auth.uid`).
2. **Admin Privilege**: The designated hospital admin (`rahulyekabote@gmail.com` and `/admins/{adminId}`) possesses clinical administration authority to view all appointments, patients, reports, and manage doctors/departments.
3. **Public Catalog Transparency**: Doctors and clinical departments are publicly readable by patients and prospective visitors so they can search specialties and view clinic hours. Only hospital administrators can create, update, or archive doctor/department listings.
4. **Identity Binding**: A user cannot forge `patientId`, `patientEmail`, or `userId` in appointments or reports to impersonate another patient.
5. **Report Integrity**: Medical reports must belong to the authenticated user uploading them and cannot be accessed by non-admin third parties.

---

## 2. The "Dirty Dozen" Malicious Payloads

1. **Payload 1 (Identity Spoofing - Appointment Hijack)**:
   - Malicious user `uid_attacker` attempts to create an appointment setting `patientId: "uid_victim"`.
   - Expected Result: `PERMISSION_DENIED`
2. **Payload 2 (Ghost Field Injection)**:
   - User submits appointment with unauthorized field `isAdminApproved: true` or `vipPass: true`.
   - Expected Result: `PERMISSION_DENIED`
3. **Payload 3 (Unauthenticated Write)**:
   - An unauthenticated request attempts to create a medical report or book an appointment.
   - Expected Result: `PERMISSION_DENIED`
4. **Payload 4 (Non-Owner Report Scraping)**:
   - User `uid_alice` attempts to read `/reports/report_bob_id` or query all reports.
   - Expected Result: `PERMISSION_DENIED`
5. **Payload 5 (Doctor Profile Alteration by Patient)**:
   - Regular authenticated patient tries to update `/doctors/doc_cardiology_1` to change consultation fee to $0.
   - Expected Result: `PERMISSION_DENIED`
6. **Payload 6 (Admin Privilege Self-Escalation)**:
   - Regular user creates `/admins/{uid_attacker}` to grant themselves administrator rights.
   - Expected Result: `PERMISSION_DENIED`
7. **Payload 7 (Oversized Payload / Denial of Wallet)**:
   - Malicious user attempts to inject 200KB strings into appointment symptoms or doctor notes.
   - Expected Result: `PERMISSION_DENIED`
8. **Payload 8 (Cross-Tenant Appointment Modification)**:
   - User `uid_attacker` attempts to cancel or modify victim's appointment `/appointments/app_victim`.
   - Expected Result: `PERMISSION_DENIED`
9. **Payload 9 (Department Tampering by Anonymous User)**:
   - Anonymous user attempts to delete `/departments/cardiology`.
   - Expected Result: `PERMISSION_DENIED`
10. **Payload 10 (User Profile Impersonation)**:
    - User tries to overwrite another user's profile at `/users/victim_user_id`.
    - Expected Result: `PERMISSION_DENIED`
11. **Payload 11 (Blanket Collection List Query)**:
    - Normal user queries entire `/appointments` collection without scoping `patientId == auth.uid`.
    - Expected Result: `PERMISSION_DENIED`
12. **Payload 12 (Timestamp Spoofing / Future Invalidation)**:
    - User attempts to write an appointment with corrupted state or invalid document IDs containing path injections.
    - Expected Result: `PERMISSION_DENIED`

---

## 3. Test Runner Specification
Tests verify that all Dirty Dozen operations return `PERMISSION_DENIED` under simulated client conditions.
