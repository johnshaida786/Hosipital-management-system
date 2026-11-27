import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useApi from "../../hooks/useApi";
import { getDoctors } from "../../services/hospitalService";
import { formatMoney } from "../../utils/format";
import Loader from "../../components/Loader";
import AlertMessage from "../../components/AlertMessage";
import PageHeader from "../../components/PageHeader";
import EmptyState from "../../components/EmptyState";

export default function Doctors() {
  const navigate = useNavigate();
  const { data, loading, error } = useApi(getDoctors, []);
  const [search, setSearch] = useState("");

  const doctors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data || []).filter((d) => !q || d.name.toLowerCase().includes(q) || d.specialization.toLowerCase().includes(q));
  }, [data, search]);

  return (
    <>
      <PageHeader title="Find a doctor" subtitle="Search by name or specialization." />
      <input
        className="form-control mb-4"
        style={{ maxWidth: 420 }}
        placeholder="Search doctors"
        aria-label="Search doctors"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <AlertMessage type="danger">{error}</AlertMessage>
      {loading ? (
        <Loader text="Loading doctors..." />
      ) : doctors.length === 0 ? (
        <EmptyState title="No doctors found">Try a different name or specialization.</EmptyState>
      ) : (
        <div className="doctor-grid">
          {doctors.map((d) => (
            <article className="doctor-card" key={d.id}>
              <h3>Dr. {d.name}</h3>
              <span className="spec">{d.specialization}</span>
              {d.qualification && <span className="meta">{d.qualification}</span>}
              <span className="meta">{d.experience_years} years of experience · Fee {formatMoney(d.consultation_fee)}</span>
              {d.bio && <p className="bio mb-2">{d.bio}</p>}
              <span className="meta">{d.open_slots > 0 ? `${d.open_slots} open slots` : "No open slots right now"}</span>
              <button className="btn btn-primary btn-sm mt-2" disabled={d.open_slots === 0} onClick={() => navigate(`/patient/book/${d.id}`)}>
                Book appointment
              </button>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
