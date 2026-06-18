# Hospital Management System

React frontend for a mocked Hospital Management System patient-care module. The backend is intentionally
not implemented yet; every screen uses local mock data so the full patient journey can be reviewed end to
end.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

## Implemented patient-care flow

- Patient Flow overview with a full arrival-to-discharge timeline.
- Reception / Triage for walk-in, emergency, referral, and transfer intake.
- Waiting Room Dashboard for queue and priority management.
- Doctor Consultation for history, assessment, diagnosis, and orders.
- Nurse Station for medication administration, vitals, and care tasks.
- Lab / Radiology for diagnostic order fulfillment and result upload.
- Pharmacy for prescription safety checks and dispensing.
- Billing for invoice generation, insurance status, and payments.
- Ward / Inpatient for bed assignment and patient progress tracking.
- Discharge for summaries, instructions, follow-up, and clearance.
- Admin Dashboard for hospital-wide workload, revenue, beds, and bottlenecks.
