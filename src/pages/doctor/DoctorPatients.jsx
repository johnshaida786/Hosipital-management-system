import useApi from "../../hooks/useApi";
import { getPatients } from "../../services/hospitalService";
import { capitalize, formatDate } from "../../utils/format";
import Loader from "../../components/Loader";
import AlertMessage from "../../components/AlertMessage";
import PageHeader from "../../components/PageHeader";
import EmptyState from "../../components/EmptyState";

export default function DoctorPatients() {
  const { data, loading, error } = useApi(getPatients, []);
  const rows = data || [];

  return (
    <>
      <PageHeader title="My patients" subtitle="Patients who have booked with you." />
      <AlertMessage type="danger">{error}</AlertMessage>
      {loading ? (
        <Loader />
      ) : rows.length === 0 ? (
        <EmptyState title="No patients yet">Patients appear here after they book an appointment with you.</EmptyState>
      ) : (
        <div className="table-wrap table-responsive">
          <table className="table align-middle">
            <thead>
              <tr><th>Patient</th><th>Contact</th><th>Gender</th><th>Blood group</th><th>Booked</th><th>Cancelled</th><th>Last visit date</th></tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong><br /><span className="text-muted small">{p.date_of_birth ? `Born ${formatDate(p.date_of_birth)}` : ""}</span></td>
                  <td>{p.email}<br /><span className="text-muted small">{p.phone || ""}</span></td>
                  <td>{capitalize(p.gender) || "-"}</td>
                  <td>{p.blood_group || "-"}</td>
                  <td>{p.booked_count}</td>
                  <td>{p.cancelled_count}</td>
                  <td>{p.last_appointment ? formatDate(p.last_appointment) : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
