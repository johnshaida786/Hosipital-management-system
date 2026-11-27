import { useState } from "react";
import useApi from "../../hooks/useApi";
import { cancelAppointment, getAppointments } from "../../services/hospitalService";
import { getErrorMessage } from "../../services/api";
import { formatDate, formatTime } from "../../utils/format";
import Loader from "../../components/Loader";
import AlertMessage from "../../components/AlertMessage";
import PageHeader from "../../components/PageHeader";
import EmptyState from "../../components/EmptyState";
import StatusBadge from "../../components/StatusBadge";

const FILTERS = [["", "All"], ["booked", "Booked"], ["cancelled", "Cancelled"], ["completed", "Completed"]];

export default function MyAppointments() {
  const [status, setStatus] = useState("");
  const { data, loading, error, reload } = useApi(() => getAppointments(status), [status]);
  const [alert, setAlert] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const handleCancel = async (a) => {
    if (!window.confirm(`Cancel your appointment with Dr. ${a.doctor_name} on ${formatDate(a.appointment_date)}?`)) return;
    setBusyId(a.id);
    setAlert(null);
    try {
      const res = await cancelAppointment(a.id);
      setAlert({ type: "success", text: res.message });
      await reload();
    } catch (err) {
      setAlert({ type: "danger", text: getErrorMessage(err) });
    } finally {
      setBusyId(null);
    }
  };

  const rows = data || [];
  return (
    <>
      <PageHeader title="My appointments" subtitle="Your booked, cancelled and past visits." />
      <AlertMessage type={alert?.type} onClose={() => setAlert(null)}>{alert?.text}</AlertMessage>
      <AlertMessage type="danger">{error}</AlertMessage>

      <div className="btn-group mb-3" role="group" aria-label="Filter by status">
        {FILTERS.map(([value, label]) => (
          <button key={value} type="button" className={`btn btn-sm ${status === value ? "btn-primary" : "btn-outline-primary"}`}
            onClick={() => setStatus(value)}>{label}</button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : rows.length === 0 ? (
        <EmptyState title="No appointments here">Appointments you book will show up in this list.</EmptyState>
      ) : (
        <div className="table-wrap table-responsive">
          <table className="table align-middle">
            <thead>
              <tr><th>Doctor</th><th>Date</th><th>Time</th><th>Reason</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td><strong>Dr. {a.doctor_name}</strong><br /><span className="text-muted small">{a.specialization}</span></td>
                  <td>{formatDate(a.appointment_date)}</td>
                  <td>{formatTime(a.appointment_time)}</td>
                  <td>{a.reason || "-"}</td>
                  <td><StatusBadge status={a.status} /></td>
                  <td className="text-end">
                    {a.status === "booked" && (
                      <button className="btn btn-outline-danger btn-sm" disabled={busyId === a.id} onClick={() => handleCancel(a)}>
                        {busyId === a.id ? "Cancelling..." : "Cancel"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
