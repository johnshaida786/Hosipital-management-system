import { useMemo, useState } from "react";
import useApi from "../../hooks/useApi";
import {
  addAvailability, deleteAvailability, getAvailability, getProfile, updateAvailability,
} from "../../services/hospitalService";
import { getErrorMessage } from "../../services/api";
import { formatDate, formatTime, todayStr } from "../../utils/format";
import Loader from "../../components/Loader";
import AlertMessage from "../../components/AlertMessage";
import PageHeader from "../../components/PageHeader";
import EmptyState from "../../components/EmptyState";
import FormField from "../../components/FormField";

const hhmm = (t) => t.slice(0, 5); // "09:30:00" -> "09:30"

export default function Availability() {
  // 1) get this doctor's id from their profile, 2) load their slots
  const profileApi = useApi(getProfile, []);
  const doctorId = profileApi.data?.doctor_id;
  const slotsApi = useApi(() => (doctorId ? getAvailability(doctorId) : Promise.resolve([])), [doctorId]);

  const [form, setForm] = useState({ date: "", start_time: "09:00", end_time: "12:00", slot_minutes: "30" });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null); // { id, start_time, end_time }

  const byDate = useMemo(() => {
    const groups = {};
    (slotsApi.data || []).forEach((s) => (groups[s.available_date] = groups[s.available_date] || []).push(s));
    return groups;
  }, [slotsApi.data]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.date) errs.date = "Choose a date.";
    else if (form.date < todayStr()) errs.date = "The date cannot be in the past.";
    if (!form.start_time) errs.start_time = "Choose a start time.";
    if (!form.end_time) errs.end_time = "Choose an end time.";
    if (form.start_time && form.end_time && form.start_time >= form.end_time) errs.end_time = "End time must be after start time.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    setAlert(null);
    try {
      const payload = { date: form.date, start_time: form.start_time, end_time: form.end_time };
      if (form.slot_minutes) payload.slot_minutes = Number(form.slot_minutes);
      const res = await addAvailability(payload);
      setAlert({ type: "success", text: res.message });
      await slotsApi.reload();
    } catch (err) {
      setAlert({ type: "danger", text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async () => {
    setAlert(null);
    try {
      const res = await updateAvailability(editing.id, { start_time: editing.start_time, end_time: editing.end_time });
      setAlert({ type: "success", text: res.message });
      setEditing(null);
      await slotsApi.reload();
    } catch (err) {
      setAlert({ type: "danger", text: getErrorMessage(err) });
    }
  };

  const handleDelete = async (slot) => {
    if (!window.confirm(`Remove the ${formatTime(slot.start_time)} slot on ${formatDate(slot.available_date)}?`)) return;
    setAlert(null);
    try {
      const res = await deleteAvailability(slot.id);
      setAlert({ type: "success", text: res.message });
      await slotsApi.reload();
    } catch (err) {
      setAlert({ type: "danger", text: getErrorMessage(err) });
    }
  };

  return (
    <>
      <PageHeader title="Availability" subtitle="Open the times patients can book with you." />
      <AlertMessage type="danger">{profileApi.error || slotsApi.error}</AlertMessage>
      <AlertMessage type={alert?.type} onClose={() => setAlert(null)}>{alert?.text}</AlertMessage>

      <form className="panel mb-4" onSubmit={handleAdd} noValidate>
        <h2 className="h5 mb-3">Add time slots</h2>
        <div className="row">
          <div className="col-md-3"><FormField label="Date" name="date" type="date" min={todayStr()} value={form.date} onChange={handleChange} error={errors.date} /></div>
          <div className="col-md-3"><FormField label="From" name="start_time" type="time" value={form.start_time} onChange={handleChange} error={errors.start_time} /></div>
          <div className="col-md-3"><FormField label="To" name="end_time" type="time" value={form.end_time} onChange={handleChange} error={errors.end_time} /></div>
          <div className="col-md-3">
            <FormField label="Split into slots of" name="slot_minutes" as="select" value={form.slot_minutes} onChange={handleChange}>
              <option value="">One single slot</option>
              <option value="15">15 minutes</option>
              <option value="20">20 minutes</option>
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">60 minutes</option>
            </FormField>
          </div>
        </div>
        <button className="btn btn-primary" disabled={saving || !doctorId}>{saving ? "Adding..." : "Add slots"}</button>
      </form>

      <h2 className="h4 mb-3">Your upcoming slots</h2>
      {profileApi.loading || slotsApi.loading ? (
        <Loader />
      ) : Object.keys(byDate).length === 0 ? (
        <EmptyState title="No slots yet">Add a date and time range above to open your first slots.</EmptyState>
      ) : (
        Object.keys(byDate).sort().map((date) => (
          <div key={date} className="mb-4">
            <h3 className="h6">{formatDate(date)}</h3>
            <div className="table-wrap table-responsive">
              <table className="table align-middle mb-0">
                <tbody>
                  {byDate[date].map((s) => (
                    <tr key={s.id}>
                      <td style={{ width: "45%" }}>
                        {editing?.id === s.id ? (
                          <div className="d-flex gap-2 align-items-center">
                            <input type="time" className="form-control form-control-sm" aria-label="Start time" value={editing.start_time}
                              onChange={(e) => setEditing({ ...editing, start_time: e.target.value })} />
                            <span>to</span>
                            <input type="time" className="form-control form-control-sm" aria-label="End time" value={editing.end_time}
                              onChange={(e) => setEditing({ ...editing, end_time: e.target.value })} />
                          </div>
                        ) : (
                          <strong>{formatTime(s.start_time)} - {formatTime(s.end_time)}</strong>
                        )}
                      </td>
                      <td>{s.is_booked ? <span className="status status-booked">Booked</span> : <span className="status status-completed">Open</span>}</td>
                      <td className="text-end">
                        {!s.is_booked && (editing?.id === s.id ? (
                          <>
                            <button className="btn btn-primary btn-sm me-1" onClick={handleSaveEdit}>Save</button>
                            <button className="btn btn-outline-primary btn-sm" onClick={() => setEditing(null)}>Cancel</button>
                          </>
                        ) : (
                          <>
                            <button className="btn btn-outline-primary btn-sm me-1"
                              onClick={() => setEditing({ id: s.id, start_time: hhmm(s.start_time), end_time: hhmm(s.end_time) })}>Edit</button>
                            <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(s)}>Remove</button>
                          </>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </>
  );
}
