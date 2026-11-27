import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useApi from "../../hooks/useApi";
import { getAppointments } from "../../services/hospitalService";
import { formatDate, formatTime, isUpcoming, todayStr } from "../../utils/format";
import Loader from "../../components/Loader";
import AlertMessage from "../../components/AlertMessage";
import PageHeader from "../../components/PageHeader";
import EmptyState from "../../components/EmptyState";
import StatusBadge from "../../components/StatusBadge";

export default function DoctorDashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useApi(() => getAppointments(), []);

  if (loading) return <Loader />;
  const all = data || [];
  const today = all.filter((a) => a.appointment_date === todayStr() && a.status === "booked");
  const upcoming = all.filter(isUpcoming).sort((a, b) =>
    `${a.appointment_date} ${a.appointment_time}`.localeCompare(`${b.appointment_date} ${b.appointment_time}`)
  );
  const cancelled = all.filter((a) => a.status === "cancelled").length;
  const patients = new Set(all.map((a) => a.patient_id)).size;

  return (
    <>
      <PageHeader title={`Welcome, Dr. ${user.name}`} subtitle="Your schedule at a glance.">
        <Link to="/doctor/availability" className="btn btn-primary">Manage availability</Link>
      </PageHeader>
      <AlertMessage type="danger">{error}</AlertMessage>

      <div className="stat-row">
        <div className="stat"><div className="num">{today.length}</div><div className="label">Appointments today</div></div>
        <div className="stat"><div className="num">{upcoming.length}</div><div className="label">Upcoming appointments</div></div>
        <div className="stat"><div className="num">{cancelled}</div><div className="label">Cancelled</div></div>
        <div className="stat"><div className="num">{patients}</div><div className="label">Patients seen or booked</div></div>
      </div>

      <h2 className="h4 mb-3">Next up</h2>
      {upcoming.length === 0 ? (
        <EmptyState title="No upcoming appointments">Open some time slots so patients can book you.</EmptyState>
      ) : (
        <div className="table-wrap table-responsive">
          <table className="table align-middle">
            <thead><tr><th>Date</th><th>Time</th><th>Patient</th><th>Reason</th><th>Status</th></tr></thead>
            <tbody>
              {upcoming.slice(0, 5).map((a) => (
                <tr key={a.id}>
                  <td>{formatDate(a.appointment_date)}</td>
                  <td>{formatTime(a.appointment_time)}</td>
                  <td>{a.patient_name}</td>
                  <td>{a.reason || "-"}</td>
                  <td><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
