import './App.css'
import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  arrivalScenarios,
  beds,
  clinicalOrders,
  dischargePlans,
  invoices,
  medicationTasks,
  patients,
  queues,
  staff,
  stageOrder,
} from './data/mockCare'
import type { Acuity, Patient } from './types'

const sections = [
  { id: 'journey', label: 'Patient Flow', role: 'Everyone' },
  { id: 'reception', label: 'Reception / Triage', role: 'Reception + triage' },
  { id: 'waiting', label: 'Waiting Room', role: 'Reception' },
  { id: 'doctor', label: 'Doctor Consultation', role: 'Doctors' },
  { id: 'nurse', label: 'Nurse Station', role: 'Nurses' },
  { id: 'lab', label: 'Lab / Radiology', role: 'Diagnostics' },
  { id: 'pharmacy', label: 'Pharmacy', role: 'Pharmacists' },
  { id: 'billing', label: 'Billing', role: 'Billing + insurance' },
  { id: 'ward', label: 'Ward / Inpatient', role: 'Ward team' },
  { id: 'discharge', label: 'Discharge', role: 'Case management' },
  { id: 'admin', label: 'Admin Dashboard', role: 'Leadership' },
] as const

type SectionId = (typeof sections)[number]['id']

const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const acuityRank: Record<Acuity, number> = {
  Resuscitation: 5,
  Emergent: 4,
  Urgent: 3,
  'Semi-urgent': 2,
  Routine: 1,
}

function getPatient(patientId: string) {
  return patients.find((patient) => patient.id === patientId) ?? patients[0]
}

function statusClass(status: string) {
  return status.toLowerCase().replaceAll(' ', '-')
}

function MetricCard({
  label,
  value,
  detail,
  tone = 'neutral',
}: {
  label: string
  value: string
  detail: string
  tone?: 'neutral' | 'success' | 'warning' | 'danger'
}) {
  return (
    <article className={`metric-card ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  )
}

function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string
  title: string
  children: ReactNode
}) {
  return (
    <header className="page-intro">
      <span>{eyebrow}</span>
      <h2>{title}</h2>
      <p>{children}</p>
    </header>
  )
}

function PatientCard({
  patient,
  active,
  onSelect,
}: {
  patient: Patient
  active: boolean
  onSelect: (patientId: string) => void
}) {
  return (
    <button
      className={`patient-card ${active ? 'active' : ''}`}
      type="button"
      onClick={() => onSelect(patient.id)}
    >
      <span className={`acuity-pill acuity-${statusClass(patient.acuity)}`}>{patient.acuity}</span>
      <strong>{patient.name}</strong>
      <small>
        {patient.id} · {patient.arrivalType} · {patient.location}
      </small>
    </button>
  )
}

function PatientSnapshot({ patient }: { patient: Patient }) {
  return (
    <aside className="snapshot card">
      <div className="snapshot-header">
        <div>
          <span className="eyebrow">Selected patient</span>
          <h3>{patient.name}</h3>
          <p>
            {patient.age} years · {patient.gender} · {patient.id}
          </p>
        </div>
        <span className={`stage-badge stage-${statusClass(patient.stage)}`}>{patient.stage}</span>
      </div>

      <div className="vitals-grid">
        {patient.vitals.map((vital) => (
          <div className={`vital ${vital.trend}`} key={vital.label}>
            <span>{vital.label}</span>
            <strong>{vital.value}</strong>
          </div>
        ))}
      </div>

      <dl className="compact-list">
        <div>
          <dt>Chief complaint</dt>
          <dd>{patient.chiefComplaint}</dd>
        </div>
        <div>
          <dt>Allergies</dt>
          <dd>{patient.allergies.length ? patient.allergies.join(', ') : 'None recorded'}</dd>
        </div>
        <div>
          <dt>Care team</dt>
          <dd>
            {patient.assignedDoctor}; {patient.assignedNurse}
          </dd>
        </div>
        <div>
          <dt>Payer</dt>
          <dd>{patient.payer}</dd>
        </div>
      </dl>
    </aside>
  )
}

function StageTimeline({ patient }: { patient: Patient }) {
  const currentIndex = stageOrder.indexOf(patient.stage)

  return (
    <div className="timeline">
      {stageOrder.map((stage, index) => (
        <div
          className={`timeline-step ${index < currentIndex ? 'done' : ''} ${
            index === currentIndex ? 'current' : ''
          }`}
          key={stage}
        >
          <span>{index + 1}</span>
          <p>{stage}</p>
        </div>
      ))}
    </div>
  )
}

function JourneyPage({ selectedPatient }: { selectedPatient: Patient }) {
  return (
    <section className="page-grid">
      <PageIntro eyebrow="End-to-end flow" title="Patient journey command center">
        Track every handoff from arrival through discharge. The mocked workflow keeps emergency,
        walk-in, referral, and transfer patients visible to the right staff member at the right time.
      </PageIntro>

      <StageTimeline patient={selectedPatient} />

      <div className="content-grid two">
        <article className="card">
          <h3>Live journey for {selectedPatient.name}</h3>
          <div className="event-list">
            {selectedPatient.journey.map((event) => (
              <div className="event" key={`${event.time}-${event.title}`}>
                <time>{event.time}</time>
                <div>
                  <strong>{event.title}</strong>
                  <span>{event.owner}</span>
                  <p>{event.details}</p>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="card">
          <h3>Staff participation model</h3>
          <div className="role-list">
            {staff.slice(0, 7).map((member) => (
              <div className="role-row" key={member.name}>
                <div>
                  <strong>{member.role}</strong>
                  <span>{member.focus}</span>
                </div>
                <em>{member.area}</em>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  )
}

function ReceptionPage({ selectedPatient }: { selectedPatient: Patient }) {
  return (
    <section className="page-grid">
      <PageIntro eyebrow="Reception / Triage" title="Accept patient, identify risk, route care">
        Reception creates or finds the medical record, triage captures vitals and acuity, and emergency
        patients can be stabilized before full registration is complete.
      </PageIntro>

      <div className="content-grid four">
        {arrivalScenarios.map((scenario) => (
          <article className="scenario-card" key={scenario.title}>
            <span className="eyebrow">{scenario.owner}</span>
            <h3>{scenario.title}</h3>
            <ul>
              {scenario.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="content-grid two">
        <article className="card">
          <h3>Registration workbench</h3>
          <div className="form-grid">
            <label>
              Arrival type
              <select defaultValue={selectedPatient.arrivalType}>
                <option>Walk-in</option>
                <option>Emergency</option>
                <option>Referral</option>
                <option>Transfer</option>
              </select>
            </label>
            <label>
              Patient name
              <input defaultValue={selectedPatient.name} />
            </label>
            <label>
              Chief complaint
              <input defaultValue={selectedPatient.chiefComplaint} />
            </label>
            <label>
              Payer / insurance
              <input defaultValue={selectedPatient.payer} />
            </label>
          </div>
          <div className="button-row">
            <button type="button">Create visit</button>
            <button type="button" className="secondary">
              Scan documents
            </button>
            <button type="button" className="secondary">
              Print wristband
            </button>
          </div>
        </article>

        <article className="card">
          <h3>Triage decision</h3>
          <div className="vitals-grid expanded">
            {selectedPatient.vitals.map((vital) => (
              <div className={`vital ${vital.trend}`} key={vital.label}>
                <span>{vital.label}</span>
                <strong>{vital.value}</strong>
              </div>
            ))}
          </div>
          <div className="triage-scale">
            {(['Resuscitation', 'Emergent', 'Urgent', 'Semi-urgent', 'Routine'] as Acuity[]).map(
              (acuity) => (
                <span
                  className={selectedPatient.acuity === acuity ? 'selected' : ''}
                  key={acuity}
                >
                  {acuity}
                </span>
              ),
            )}
          </div>
        </article>
      </div>
    </section>
  )
}

function WaitingRoomPage({ onSelectPatient }: { onSelectPatient: (patientId: string) => void }) {
  const sortedQueues = [...queues].sort((a, b) => acuityRank[b.priority] - acuityRank[a.priority])

  return (
    <section className="page-grid">
      <PageIntro eyebrow="Waiting room" title="Queue management and patient movement">
        Reception staff can monitor clinical priority, waiting time, room readiness, and the next
        action required before a patient leaves the waiting area.
      </PageIntro>

      <div className="queue-board">
        {sortedQueues.map((queueItem, index) => {
          const patient = getPatient(queueItem.patientId)

          return (
            <article className="queue-card" key={queueItem.patientId}>
              <div className="queue-rank">{index + 1}</div>
              <div>
                <span className={`acuity-pill acuity-${statusClass(queueItem.priority)}`}>
                  {queueItem.priority}
                </span>
                <h3>{patient.name}</h3>
                <p>{queueItem.queue}</p>
                <small>Waiting {queueItem.waiting}</small>
              </div>
              <strong>{queueItem.nextStep}</strong>
              <button type="button" onClick={() => onSelectPatient(patient.id)}>
                Open chart
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function DoctorPage({ selectedPatient }: { selectedPatient: Patient }) {
  const orders = clinicalOrders.filter((order) => order.patientId === selectedPatient.id)

  return (
    <section className="page-grid">
      <PageIntro eyebrow="Doctor consultation" title="History, diagnosis, and clinical orders">
        Doctors review the triage record, capture clinical notes, record working diagnoses, and place
        lab, imaging, procedure, and medication orders.
      </PageIntro>

      <div className="content-grid two uneven">
        <article className="card consultation-note">
          <h3>Consultation note</h3>
          <label>
            History and examination
            <textarea
              defaultValue={`Presents with ${selectedPatient.chiefComplaint}. Allergies: ${
                selectedPatient.allergies.join(', ') || 'none recorded'
              }. Vitals reviewed and risk stratified as ${selectedPatient.acuity}.`}
            />
          </label>
          <label>
            Assessment / diagnosis
            <textarea defaultValue="Working diagnosis, differential diagnosis, and severity documented here." />
          </label>
          <div className="button-row">
            <button type="button">Sign note</button>
            <button type="button" className="secondary">
              Admit patient
            </button>
            <button type="button" className="secondary">
              Discharge from clinic
            </button>
          </div>
        </article>

        <article className="card">
          <h3>Orders for {selectedPatient.name}</h3>
          <div className="order-stack">
            {orders.length ? (
              orders.map((order) => (
                <div className="order-row" key={order.id}>
                  <span>{order.type}</span>
                  <div>
                    <strong>{order.name}</strong>
                    <small>
                      {order.status} · {order.owner} · ETA {order.eta}
                    </small>
                  </div>
                </div>
              ))
            ) : (
              <p className="empty-state">No active orders for this patient.</p>
            )}
          </div>
          <div className="quick-orders">
            {['CBC', 'Chest X-ray', 'Urinalysis', 'IV fluids', 'Referral', 'Observation'].map(
              (order) => (
                <button type="button" className="chip-button" key={order}>
                  + {order}
                </button>
              ),
            )}
          </div>
        </article>
      </div>
    </section>
  )
}

function NursePage({ selectedPatient }: { selectedPatient: Patient }) {
  const tasks = medicationTasks.filter((task) => task.patientId === selectedPatient.id)

  return (
    <section className="page-grid">
      <PageIntro eyebrow="Nurse station" title="Medication, vitals, and care-task tracking">
        Nurses see due medications, observation frequency, escalation flags, and bedside tasks across
        emergency and inpatient areas.
      </PageIntro>

      <div className="content-grid two">
        <article className="card">
          <h3>Medication administration record</h3>
          <div className="task-list">
            {(tasks.length ? tasks : medicationTasks).map((task) => (
              <div className="task-row" key={task.id}>
                <span className={`status-dot ${statusClass(task.status)}`}></span>
                <div>
                  <strong>{task.medicine}</strong>
                  <small>
                    {task.dose} · Due {task.due} · {getPatient(task.patientId).name}
                  </small>
                </div>
                <em>{task.status}</em>
              </div>
            ))}
          </div>
        </article>

        <article className="card">
          <h3>Observation chart</h3>
          <div className="vitals-grid expanded">
            {selectedPatient.vitals.map((vital) => (
              <div className={`vital ${vital.trend}`} key={vital.label}>
                <span>{vital.label}</span>
                <strong>{vital.value}</strong>
              </div>
            ))}
          </div>
          <div className="nursing-plan">
            <strong>Next nursing actions</strong>
            <ul>
              <li>Repeat full vital signs based on acuity schedule.</li>
              <li>Document medication response and adverse reactions.</li>
              <li>Escalate pain, fever, respiratory change, or abnormal lab results.</li>
            </ul>
          </div>
        </article>
      </div>
    </section>
  )
}

function LabRadiologyPage() {
  return (
    <section className="page-grid">
      <PageIntro eyebrow="Lab / Radiology" title="Fulfill orders and upload results">
        Diagnostic teams receive orders from doctors, track specimen or scan progress, upload results,
        and flag critical findings back to the clinical team.
      </PageIntro>

      <div className="content-grid two">
        <article className="card">
          <h3>Diagnostic order queue</h3>
          <div className="order-stack">
            {clinicalOrders
              .filter((order) => order.type === 'Lab' || order.type === 'Imaging')
              .map((order) => (
                <div className="order-row" key={order.id}>
                  <span>{order.type}</span>
                  <div>
                    <strong>{order.name}</strong>
                    <small>
                      {getPatient(order.patientId).name} · {order.status} · ETA {order.eta}
                    </small>
                  </div>
                </div>
              ))}
          </div>
        </article>

        <article className="card result-upload">
          <h3>Result upload</h3>
          <label>
            Select order
            <select defaultValue="ORD-3001">
              {clinicalOrders.map((order) => (
                <option key={order.id}>{order.id} - {order.name}</option>
              ))}
            </select>
          </label>
          <label>
            Result summary
            <textarea defaultValue="Enter structured result summary and critical comments." />
          </label>
          <div className="button-row">
            <button type="button">Publish result</button>
            <button type="button" className="danger">
              Call critical result
            </button>
          </div>
        </article>
      </div>
    </section>
  )
}

function PharmacyPage() {
  const medicationOrders = clinicalOrders.filter((order) => order.type === 'Medication')

  return (
    <section className="page-grid">
      <PageIntro eyebrow="Pharmacy" title="Review safety and dispense prescriptions">
        Pharmacists validate allergies, stock availability, substitutions, dispensing status, and
        bedside medication handoff.
      </PageIntro>

      <div className="content-grid two">
        <article className="card">
          <h3>Prescription queue</h3>
          <div className="order-stack">
            {medicationOrders.map((order) => {
              const patient = getPatient(order.patientId)

              return (
                <div className="order-row" key={order.id}>
                  <span>Rx</span>
                  <div>
                    <strong>{order.name}</strong>
                    <small>
                      {patient.name} · Allergies: {patient.allergies.join(', ') || 'None'} ·{' '}
                      {order.status}
                    </small>
                  </div>
                </div>
              )
            })}
          </div>
        </article>

        <article className="card">
          <h3>Dispensing controls</h3>
          <div className="stock-grid">
            {['Antibiotics', 'Analgesics', 'Nebulizers', 'Insulin', 'Discharge packs', 'IV fluids'].map(
              (item, index) => (
                <div key={item}>
                  <span>{item}</span>
                  <strong>{index % 2 === 0 ? 'In stock' : 'Low stock'}</strong>
                </div>
              ),
            )}
          </div>
          <div className="button-row">
            <button type="button">Dispense selected</button>
            <button type="button" className="secondary">
              Request substitution
            </button>
          </div>
        </article>
      </div>
    </section>
  )
}

function BillingPage() {
  return (
    <section className="page-grid">
      <PageIntro eyebrow="Billing" title="Invoice, insurance, deposits, and payment">
        Billing teams capture services as they happen, handle emergency billing holds, verify insurance,
        collect deposits, and close balances before discharge when required.
      </PageIntro>

      <div className="invoice-grid">
        {invoices.map((invoice) => {
          const due = invoice.total - invoice.paid
          const patient = getPatient(invoice.patientId)

          return (
            <article className="invoice-card" key={invoice.id}>
              <div>
                <span className="eyebrow">{invoice.id}</span>
                <h3>{patient.name}</h3>
                <p>{invoice.items.join(', ')}</p>
              </div>
              <dl className="billing-total">
                <div>
                  <dt>Total</dt>
                  <dd>{money.format(invoice.total)}</dd>
                </div>
                <div>
                  <dt>Paid</dt>
                  <dd>{money.format(invoice.paid)}</dd>
                </div>
                <div>
                  <dt>Due</dt>
                  <dd>{money.format(due)}</dd>
                </div>
              </dl>
              <span className={`claim-status ${statusClass(invoice.insuranceStatus)}`}>
                {invoice.insuranceStatus}
              </span>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function WardPage() {
  return (
    <section className="page-grid">
      <PageIntro eyebrow="Ward / Inpatient" title="Bed assignment and progress tracking">
        Ward teams receive admitted patients, assign beds, reconcile orders, run nursing observations,
        and document daily progress until discharge criteria are met.
      </PageIntro>

      <div className="content-grid two">
        <article className="card">
          <h3>Bed board</h3>
          <div className="bed-grid">
            {beds.map((bed) => (
              <div className={`bed-card ${statusClass(bed.status)}`} key={bed.id}>
                <strong>{bed.id}</strong>
                <span>{bed.ward}</span>
                <small>{bed.patientId ? getPatient(bed.patientId).name : bed.status}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="card">
          <h3>Inpatient progress</h3>
          {patients
            .filter((patient) => patient.stage === 'Inpatient')
            .map((patient) => (
              <div className="progress-note" key={patient.id}>
                <span className="stage-badge">{patient.location}</span>
                <h4>{patient.name}</h4>
                <p>Stable post-op course. Nursing observations continue every 4 hours.</p>
                <ul>
                  <li>Doctor ward round completed</li>
                  <li>Medication reconciliation done</li>
                  <li>Discharge readiness review pending</li>
                </ul>
              </div>
            ))}
        </article>
      </div>
    </section>
  )
}

function DischargePage() {
  return (
    <section className="page-grid">
      <PageIntro eyebrow="Discharge" title="Summary, instructions, follow-up, and closure">
        Case managers coordinate the final clinical summary, medication supply, patient education,
        billing clearance, transport, and follow-up appointments.
      </PageIntro>

      <div className="content-grid two">
        {dischargePlans.map((plan) => {
          const patient = getPatient(plan.patientId)

          return (
            <article className="card discharge-card" key={plan.patientId}>
              <span className="eyebrow">{plan.owner}</span>
              <h3>{patient.name}</h3>
              <p>{plan.summary}</p>
              <ul className="checklist">
                {plan.checklist.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <strong>Follow-up: {plan.followUp}</strong>
              <div className="button-row">
                <button type="button">Generate summary</button>
                <button type="button" className="secondary">
                  Schedule follow-up
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function AdminPage() {
  const occupiedBeds = beds.filter((bed) => bed.status === 'Occupied').length
  const openBalance = invoices.reduce((sum, invoice) => sum + invoice.total - invoice.paid, 0)
  const criticalVitals = patients.flatMap((patient) =>
    patient.vitals.filter((vital) => vital.trend === 'critical'),
  ).length

  return (
    <section className="page-grid">
      <PageIntro eyebrow="Admin dashboard" title="Hospital-wide operational overview">
        Administrators see throughput, queue pressure, bed utilization, diagnostic load, open revenue,
        and staff workload across the patient-care module.
      </PageIntro>

      <div className="metrics-grid">
        <MetricCard label="Active patients" value={`${patients.length}`} detail="Across ED, clinic, ward" />
        <MetricCard
          label="Occupied beds"
          value={`${occupiedBeds}/${beds.length}`}
          detail="Includes reserved ICU capacity"
          tone="warning"
        />
        <MetricCard
          label="Open balance"
          value={money.format(openBalance)}
          detail="Insurance and patient due"
          tone="danger"
        />
        <MetricCard
          label="Critical vitals"
          value={`${criticalVitals}`}
          detail="Need clinician acknowledgement"
          tone={criticalVitals ? 'danger' : 'success'}
        />
      </div>

      <div className="content-grid two">
        <article className="card">
          <h3>Staff workload</h3>
          <div className="role-list">
            {staff.map((member) => (
              <div className="role-row" key={member.name}>
                <div>
                  <strong>{member.name}</strong>
                  <span>{member.role} · {member.area}</span>
                </div>
                <em>{member.load}</em>
              </div>
            ))}
          </div>
        </article>

        <article className="card">
          <h3>Bottleneck watch</h3>
          <div className="task-list">
            <div className="task-row">
              <span className="status-dot needs-review"></span>
              <div>
                <strong>Emergency diagnostic queue</strong>
                <small>CT abdomen and lab culture pending for a high-acuity patient.</small>
              </div>
              <em>High</em>
            </div>
            <div className="task-row">
              <span className="status-dot due"></span>
              <div>
                <strong>Insurance pre-authorization</strong>
                <small>Emergency invoice needs approval before inpatient transfer.</small>
              </div>
              <em>Medium</em>
            </div>
            <div className="task-row">
              <span className="status-dot given"></span>
              <div>
                <strong>Discharge lounge capacity</strong>
                <small>Two patients ready for education and final paperwork.</small>
              </div>
              <em>Stable</em>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('journey')
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0].id)
  const selectedPatient = useMemo(() => getPatient(selectedPatientId), [selectedPatientId])

  const activeLabel = sections.find((section) => section.id === activeSection)?.label

  function renderSection() {
    switch (activeSection) {
      case 'reception':
        return <ReceptionPage selectedPatient={selectedPatient} />
      case 'waiting':
        return <WaitingRoomPage onSelectPatient={setSelectedPatientId} />
      case 'doctor':
        return <DoctorPage selectedPatient={selectedPatient} />
      case 'nurse':
        return <NursePage selectedPatient={selectedPatient} />
      case 'lab':
        return <LabRadiologyPage />
      case 'pharmacy':
        return <PharmacyPage />
      case 'billing':
        return <BillingPage />
      case 'ward':
        return <WardPage />
      case 'discharge':
        return <DischargePage />
      case 'admin':
        return <AdminPage />
      default:
        return <JourneyPage selectedPatient={selectedPatient} />
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span>HMS</span>
          <div>
            <strong>Hospital Care</strong>
            <small>Patient management module</small>
          </div>
        </div>

        <nav className="module-nav" aria-label="Patient care modules">
          {sections.map((section) => (
            <button
              className={activeSection === section.id ? 'active' : ''}
              key={section.id}
              type="button"
              onClick={() => setActiveSection(section.id)}
            >
              <span>{section.label}</span>
              <small>{section.role}</small>
            </button>
          ))}
        </nav>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <span className="eyebrow">Mocked frontend · No backend connected</span>
            <h1>{activeLabel}</h1>
          </div>
          <div className="topbar-actions">
            <button type="button" className="secondary">
              New patient
            </button>
            <button type="button">Handoff board</button>
          </div>
        </header>

        <section className="workspace">
          <aside className="patient-rail">
            <div className="rail-header">
              <span className="eyebrow">Active patients</span>
              <strong>{patients.length} today</strong>
            </div>
            {patients.map((patient) => (
              <PatientCard
                active={patient.id === selectedPatient.id}
                key={patient.id}
                onSelect={setSelectedPatientId}
                patient={patient}
              />
            ))}
          </aside>

          <section className="module-panel">
            <PatientSnapshot patient={selectedPatient} />
            {renderSection()}
          </section>
        </section>
      </main>
    </div>
  )
}

export default App
