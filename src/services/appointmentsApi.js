// Tables: APPOINTMENTS + APPOINTMENT_LOGS
import { load, save, nextId } from "./db";
import { addLog, attachDetails } from "./helpers";
import { CLINIC, STATUS, NEXT_STATUS } from "../utils/constants";
import { toMinutes, toTime, todayStr } from "../utils/format";

/* ----- time slots (calculated, not stored) ----- */
export async function getSlots(date, serviceId) {
  const db = load();
  const service = db.services.find((s) => s.id === Number(serviceId));
  if (!service || new Date(date + "T00:00").getDay() === 0) return []; // closed Sundays

  const busy = db.appointments.filter((a) => a.appointment_date === date && a.status !== STATUS.CANCELLED);
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const slots = [];

  for (let s = toMinutes(CLINIC.open); s + service.duration_minutes <= toMinutes(CLINIC.close); s += CLINIC.stepMinutes) {
    const e = s + service.duration_minutes;
    const overlaps = busy.some((a) => s < toMinutes(a.end_time) && e > toMinutes(a.start_time));
    const past = date === todayStr() && s <= nowMin;
    slots.push({ start: toTime(s), end: toTime(e), available: !overlaps && !past });
  }
  return slots;
}

/* ----- appointments ----- */
const makeReference = (appointments) => {
  let ref;
  do ref = "DNT-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  while (appointments.some((a) => a.booking_reference === ref));
  return ref;
};

export async function createAppointment(form) {
  const db = load();
  const service = db.services.find((s) => s.id === Number(form.service_id));
  const slots = await getSlots(form.appointment_date, form.service_id);
  const slot = slots.find((s) => s.start === form.start_time && s.available);
  if (!slot) throw new Error("Sorry, that time slot is no longer available.");

  const appt = {
    id: nextId(db.appointments),
    booking_reference: makeReference(db.appointments),
    patient_name: form.patient_name.trim(),
    email: form.email.trim().toLowerCase(),
    phone: form.phone.trim(),
    service_id: service.id,
    appointment_date: form.appointment_date,
    start_time: slot.start,
    end_time: slot.end,
    status: STATUS.PENDING,
    service_price_at_booking: service.price, // price is frozen at booking time
  };
  db.appointments.push(appt);
  addLog(db, appt.id, null, null, STATUS.PENDING, "Booked online by patient");
  save(db);
  return appt;
}

export async function findAppointment(reference, email) {
  const db = load();
  const a = db.appointments.find(
    (x) => x.booking_reference === reference.trim().toUpperCase() && x.email === email.trim().toLowerCase()
  );
  return a ? attachDetails(db, a) : null;
}

export async function getAppointments() {
  const db = load();
  return db.appointments
    .map((a) => attachDetails(db, a))
    .sort((a, b) => (b.appointment_date + b.start_time).localeCompare(a.appointment_date + a.start_time));
}

export async function getAppointment(id) {
  const db = load();
  const a = db.appointments.find((x) => x.id === Number(id));
  return a ? attachDetails(db, a) : null;
}

// userId = null means the patient did it (guest, no account)
export async function changeStatus(id, newStatus, userId = null, description = "") {
  const db = load();
  const appt = db.appointments.find((a) => a.id === Number(id));
  if (!NEXT_STATUS[appt.status].includes(newStatus)) throw new Error("This status change is not allowed.");
  addLog(db, appt.id, userId, appt.status, newStatus, description);
  appt.status = newStatus;
  save(db);
}
