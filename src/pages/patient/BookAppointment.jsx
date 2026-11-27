import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useApi from "../../hooks/useApi";
import { bookAppointment, getAvailability, getDoctors } from "../../services/hospitalService";
import { getErrorMessage } from "../../services/api";
import { formatDate, formatMoney, formatShortDate, formatTime } from "../../utils/format";
import Loader from "../../components/Loader";
import AlertMessage from "../../components/AlertMessage";
import PageHeader from "../../components/PageHeader";
import EmptyState from "../../components/EmptyState";
import FormField from "../../components/FormField";

export default function BookAppointment() {
  const { doctorId } = useParams();
  const navigate = useNavigate();

  const doctorsApi = useApi(getDoctors, []);
  const slotsApi = useApi(() => (doctorId ? getAvailability(doctorId) : Promise.resolve([])), [doctorId]);

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);
  const [confirmed, setConfirmed] = useState(null);

  const doctor = (doctorsApi.data || []).find((d) => String(d.id) === String(doctorId));

  // Group the slots by date: { "2026-12-01": [slot, slot], ... }
  const byDate = useMemo(() => {
    const groups = {};
    (slotsApi.data || []).forEach((s) => {
      (groups[s.available_date] = groups[s.available_date] || []).push(s);
    });
    return groups;
  }, [slotsApi.data]);
  const dates = Object.keys(byDate).sort();
  const activeDate = selectedDate && byDate[selectedDate] ? selectedDate : dates[0];

  const handleDoctorChange = (e) => {
    setSelectedDate("");
    setSelectedSlot(null);
    setAlert(null);
    navigate(e.target.value ? `/patient/book/${e.target.value}` : "/patient/book");
  };

  const handleBook = async () => {
    if (!selectedSlot) {
      setAlert({ type: "danger", text: "Choose a time slot first." });
      return;
    }
    setSubmitting(true);
    setAlert(null);
    try {
      const res = await bookAppointment(selectedSlot.id, reason);
      setConfirmed(res.data);
    } catch (err) {
      setAlert({ type: "danger", text: getErrorMessage(err) });
      setSelectedSlot(null);
      slotsApi.reload(); // the slot may have just been taken, so refresh the list
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <>
        <PageHeader title="You are booked" subtitle="Your appointment is confirmed." />
        <div className="panel">
          <h2 className="h4">Dr. {confirmed.doctor_name}</h2>
          <p className="text-muted mb-2">{confirmed.specialization}</p>
          <p className="mb-2"><strong>{formatDate(confirmed.appointment_date)}</strong> at <strong>{formatTime(confirmed.appointment_time)}</strong></p>
          {confirmed.reason && <p className="mb-2">Reason: {confirmed.reason}</p>}
          <p className="mb-3">Appointment reference: #{confirmed.id}</p>
          <Link to="/patient/appointments" className="btn btn-primary">View my appointments</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Book an appointment" subtitle="Pick a doctor, a day and a time." />
      <AlertMessage type="danger">{doctorsApi.error || slotsApi.error}</AlertMessage>
      <AlertMessage type={alert?.type} onClose={() => setAlert(null)}>{alert?.text}</AlertMessage>

      <FormField label="Doctor" name="doctor" as="select" value={doctorId || ""} onChange={handleDoctorChange}>
        <option value="">Select a doctor</option>
        {(doctorsApi.data || []).map((d) => (
          <option key={d.id} value={d.id}>Dr. {d.name} - {d.specialization}</option>
        ))}
      </FormField>
      {doctor && (
        <p className="text-muted">Consultation fee: {formatMoney(doctor.consultation_fee)}</p>
      )}

      {!doctorId ? (
        <EmptyState title="Choose a doctor to see their open times" />
      ) : slotsApi.loading ? (
        <Loader text="Loading open times..." />
      ) : dates.length === 0 ? (
        <EmptyState title="No open times">This doctor has no open slots right now. Please check back later.</EmptyState>
      ) : (
        <>
          <h2 className="h5">Day</h2>
          <div className="date-chips">
            {dates.map((d) => (
              <button key={d} type="button" className={`date-chip ${d === activeDate ? "selected" : ""}`}
                onClick={() => { setSelectedDate(d); setSelectedSlot(null); }}>
                {formatShortDate(d)}
                <small>{byDate[d].length} open</small>
              </button>
            ))}
          </div>

          <h2 className="h5">Time</h2>
          <div className="slot-grid">
            {byDate[activeDate].map((s) => (
              <button key={s.id} type="button" className={`slot ${selectedSlot?.id === s.id ? "selected" : ""}`}
                onClick={() => setSelectedSlot(s)} aria-pressed={selectedSlot?.id === s.id}>
                {formatTime(s.start_time)} - {formatTime(s.end_time)}
              </button>
            ))}
          </div>

          <div style={{ maxWidth: 520 }}>
            <FormField label="Reason for visit (optional)" name="reason" as="textarea" value={reason} maxLength={255}
              onChange={(e) => setReason(e.target.value)} />
            <button className="btn btn-primary" onClick={handleBook} disabled={submitting || !selectedSlot}>
              {submitting ? "Booking..." : selectedSlot
                ? `Confirm ${formatShortDate(selectedSlot.available_date)}, ${formatTime(selectedSlot.start_time)}`
                : "Confirm appointment"}
            </button>
          </div>
        </>
      )}
    </>
  );
}
