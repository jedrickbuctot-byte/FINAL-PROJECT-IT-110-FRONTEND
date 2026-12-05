import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { createAppointment, getServices, getSlots } from "../../../services/api";
import { peso, prettyTime, todayStr } from "../../../utils/format";
import { ui } from "../../../components/ui";

export default function BookingPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    service_id: params.get("service") || "",
    appointment_date: "",
    start_time: "",
    patient_name: "",
    email: "",
    phone: "",
  });

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  // changing service or date clears the chosen time
  const setSchedule = (field) => (e) => setForm({ ...form, [field]: e.target.value, start_time: "" });
  const service = services.find((s) => s.id === Number(form.service_id));

  useEffect(() => { getServices({ activeOnly: true }).then(setServices); }, []);

  // Reload the slots whenever the service or date changes
  useEffect(() => {
    if (form.service_id && form.appointment_date) getSlots(form.appointment_date, form.service_id).then(setSlots);
    else setSlots([]);
  }, [form.service_id, form.appointment_date]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.start_time) return setError("Please choose a time slot.");
    setSaving(true);
    try {
      const appt = await createAppointment(form);
      navigate(`/booking/success/${appt.booking_reference}`, { state: { email: appt.email } });
    } catch (err) {
      setError(err.message);
      getSlots(form.appointment_date, form.service_id).then(setSlots);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-6">
      <h1 className={ui.h1}>Book an Appointment</h1>

      <div className={`${ui.card} space-y-4`}>
        <h2 className="font-semibold text-slate-800">1. Service & schedule</h2>
        <div>
          <label className={ui.label}>Service</label>
          <select required className={ui.input} value={form.service_id} onChange={setSchedule("service_id")}>
            <option value="">Select a service…</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.name} – {peso(s.price)} ({s.duration_minutes} min)</option>
            ))}
          </select>
        </div>
        <div>
          <label className={ui.label}>Date</label>
          <input required type="date" min={todayStr()} className={ui.input} value={form.appointment_date} onChange={setSchedule("appointment_date")} />
        </div>

        {form.service_id && form.appointment_date && (
          <div>
            <label className={ui.label}>Available times</label>
            {slots.length === 0 ? (
              <p className="text-sm text-slate-500">The clinic is closed on this day. Please pick another date.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {slots.map((s) => (
                  <button
                    key={s.start}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setForm({ ...form, start_time: s.start })}
                    className={`rounded-lg border px-2 py-2 text-sm ${
                      form.start_time === s.start
                        ? "border-teal-600 bg-teal-600 text-white"
                        : s.available
                        ? "border-slate-300 bg-white hover:border-teal-600"
                        : "cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400 line-through"
                    }`}
                  >
                    {prettyTime(s.start)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className={`${ui.card} space-y-4`}>
        <h2 className="font-semibold text-slate-800">2. Your details</h2>
        <div>
          <label className={ui.label}>Full name</label>
          <input required className={ui.input} value={form.patient_name} onChange={set("patient_name")} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={ui.label}>Email</label>
            <input required type="email" className={ui.input} value={form.email} onChange={set("email")} />
          </div>
          <div>
            <label className={ui.label}>Phone</label>
            <input required type="tel" className={ui.input} value={form.phone} onChange={set("phone")} />
          </div>
        </div>
      </div>

      {service && <p className="text-sm text-slate-600">Total to pay at the clinic: <b>{peso(service.price)}</b></p>}
      {error && <p className={ui.error}>{error}</p>}
      <button disabled={saving} className={ui.btn}>{saving ? "Booking…" : "Confirm Booking"}</button>
    </form>
  );
}
