export type ArrivalType = 'Walk-in' | 'Emergency' | 'Referral' | 'Transfer'

export type Acuity = 'Resuscitation' | 'Emergent' | 'Urgent' | 'Semi-urgent' | 'Routine'

export type PatientStage =
  | 'Arrival'
  | 'Triage'
  | 'Waiting'
  | 'Consultation'
  | 'Orders'
  | 'Medication'
  | 'Billing'
  | 'Inpatient'
  | 'Discharge'

export type StaffRole =
  | 'Receptionist'
  | 'Triage Nurse'
  | 'Emergency Doctor'
  | 'Physician'
  | 'Nurse'
  | 'Lab Technician'
  | 'Radiologist'
  | 'Pharmacist'
  | 'Billing Officer'
  | 'Insurance Coordinator'
  | 'Ward Clerk'
  | 'Case Manager'

export interface VitalSign {
  label: string
  value: string
  trend: 'stable' | 'watch' | 'critical'
}

export interface JourneyEvent {
  time: string
  title: string
  owner: StaffRole
  details: string
}

export interface Patient {
  id: string
  name: string
  age: number
  gender: string
  arrivalType: ArrivalType
  chiefComplaint: string
  acuity: Acuity
  stage: PatientStage
  location: string
  payer: string
  balance: number
  allergies: string[]
  assignedDoctor: string
  assignedNurse: string
  vitals: VitalSign[]
  journey: JourneyEvent[]
}

export interface StaffMember {
  name: string
  role: StaffRole
  area: string
  focus: string
  load: string
}

export interface QueueItem {
  patientId: string
  queue: string
  priority: Acuity
  waiting: string
  nextStep: string
}

export interface ClinicalOrder {
  id: string
  patientId: string
  type: 'Lab' | 'Imaging' | 'Medication' | 'Procedure'
  name: string
  status: 'Ordered' | 'Collected' | 'In progress' | 'Result ready' | 'Dispensed' | 'Completed'
  owner: StaffRole
  eta: string
}

export interface MedicationTask {
  id: string
  patientId: string
  medicine: string
  dose: string
  due: string
  status: 'Due' | 'Given' | 'Held' | 'Needs review'
}

export interface Invoice {
  id: string
  patientId: string
  items: string[]
  insuranceStatus: 'Not started' | 'Pre-authorization' | 'Submitted' | 'Approved' | 'Rejected'
  total: number
  paid: number
}

export interface Bed {
  id: string
  ward: string
  status: 'Available' | 'Occupied' | 'Cleaning' | 'Reserved'
  patientId?: string
}

export interface DischargePlan {
  patientId: string
  summary: string
  checklist: string[]
  followUp: string
  owner: StaffRole
}
