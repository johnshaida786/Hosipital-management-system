import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useApi from "../../hooks/useApi";
import { getAppointments } from "../../services/hospitalService";
import { formatDate, formatTime, isUpcoming } from "../../utils/format";
import Loader from "../../components/Loader";
import AlertMessage from "../../components/AlertMessage";
import PageHeader from "../../components/PageHeader";
import EmptyState from "../../components/EmptyState";

export default function PatientDashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useApi(() => getAppointments(), []);

  if (loading) return <Loader />;
  const appointments = data || [];
  const upcoming = appointments.filter(isUpcoming).sort((a, b) =>
    `${a.appointment_date} ${a.appointment_time}`.localeCompare(`${b.appointment_date} ${b.appointment_time}`)
  );
  const cancelled = appointments.filter((a) => a.status === "cancelled").length;
  const next = upcoming[0];

  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(" ")[0]}`} subtitle="Here is what is coming up." >
        <Link to="/patient/book" className="btn btn-primary">Book an appointment</Link>
      </PageHeader>
      <AlertMessage type="danger">{error}</AlertMessage>

      <div className="stat-row">
        <div className="stat"><div className="num">{upcoming.length}</div><div className="label">Upcoming appointments</div></div>
        <div className="stat"><div className="num">{appointments.length}</div><div className="label">Total appointments</div></div>
        <div className="stat"><div className="num">{cancelled}</div><div className="label">Cancelled</div></div>
      </div>

      <h2 className="h4 mb-3">Your next appointment</h2>
      {next ? (
        <div className="panel">
          <h3 className="h5 mb-1">Dr. {next.doctor_name}</h3>
          <p className="mb-1 text-muted">{next.specialization}</p>
          <p className="mb-2"><strong>{formatDate(next.appointment_date)}</strong> at <strong>{formatTime(next.appointment_time)}</strong></p>
          {next.reason && <p className="mb-2 text-muted">Reason: {next.reason}</p>}
          <Link to="/patient/appointments" className="btn btn-outline-primary btn-sm">View all appointments</Link>
        </div>
      ) : (
        <EmptyState title="Nothing booked yet">
          <p className="mb-2">Find a doctor and pick a time that suits you.</p>
          <Link to="/patient/doctors" className="btn btn-primary btn-sm">Find a doctor</Link>
        </EmptyState>
      )}
    </>
  );
}
