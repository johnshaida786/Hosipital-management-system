import { Fragment, useState } from "react";
import useApi from "../../hooks/useApi";
import { completeAppointment, getAppointments } from "../../services/hospitalService";
import { getErrorMessage } from "../../services/api";
import { capitalize, formatDate, formatTime } from "../../utils/format";
import Loader from "../../components/Loader";
import AlertMessage from "../../components/AlertMessage";
import PageHeader from "../../components/PageHeader";
import EmptyState from "../../components/EmptyState";
import StatusBadge from "../../components/StatusBadge";

const FILTERS = [["", "All"], ["booked", "Booked"], ["cancelled", "Cancelled"], ["completed", "Completed"]];

export default function DoctorAppointments() {
  const [status, setStatus] = useState("");
  const [openId, setOpenId] = useState(null);
  const { data, loading, error, reload } = useApi(() => getAppointments(status), [status]);
  const [alert, setAlert] = useState(null);
  const rows = data || [];

  const handleComplete = async (a) => {
    setAlert(null);
    try {
      const res = await completeAppointment(a.id);
      setAlert({ type: "success", text: res.message });
      await reload();
    } catch (err) {
      setAlert({ type: "danger", text: getErrorMessage(err) });
    }
  };

  return (
    <>
      <PageHeader title="My appointments" subtitle="Everyone who has booked time with you." />
      <AlertMessage type="danger">{error}</AlertMessage>
      <AlertMessage type={alert?.type} onClose={() => setAlert(null)}>{alert?.text}</AlertMessage>

      <div className="btn-group mb-3" role="group" aria-label="Filter by status">
        {FILTERS.map(([value, label]) => (
          <button key={value} type="button" className={`btn btn-sm ${status === value ? "btn-primary" : "btn-outline-primary"}`}
            onClick={() => { setStatus(value); setOpenId(null); }}>{label}</button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : rows.length === 0 ? (
        <EmptyState title="No appointments here">Booked and cancelled appointments will appear in this list.</EmptyState>
      ) : (
        <div className="table-wrap table-responsive">
          <table className="table align-middle">
            <thead><tr><th>Date</th><th>Time</th><th>Patient</th><th>Reason</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {rows.map((a) => (
                <Fragment key={a.id}>
                  <tr>
                    <td>{formatDate(a.appointment_date)}</td>
                    <td>{formatTime(a.appointment_time)}</td>
                    <td>{a.patient_name}</td>
                    <td>{a.reason || "-"}</td>
                    <td><StatusBadge status={a.status} /></td>
                    <td className="text-end text-nowrap">
                      {a.status === "booked" && (
                        <button className="btn btn-outline-primary btn-sm me-1" onClick={() => handleComplete(a)}>Mark completed</button>
                      )}
                      <button className="btn btn-link btn-sm" onClick={() => setOpenId(openId === a.id ? null : a.id)}>
                        {openId === a.id ? "Hide details" : "Details"}
                      </button>
                    </td>
                  </tr>
                  {openId === a.id && (
                    <tr className="detail-row">
                      <td colSpan={6}>
                        <div className="row g-2 small">
                          <div className="col-sm-6 col-lg-3"><strong>Email</strong><br />{a.patient_email}</div>
                          <div className="col-sm-6 col-lg-3"><strong>Phone</strong><br />{a.patient_phone || "-"}</div>
                          <div className="col-sm-6 col-lg-2"><strong>Gender</strong><br />{capitalize(a.patient_gender) || "-"}</div>
                          <div className="col-sm-6 col-lg-2"><strong>Date of birth</strong><br />{a.patient_dob ? formatDate(a.patient_dob) : "-"}</div>
                          <div className="col-sm-6 col-lg-2"><strong>Blood group</strong><br />{a.patient_blood_group || "-"}</div>
                          {a.status === "cancelled" && a.cancelled_at && (
                            <div className="col-12 text-danger">The patient cancelled this appointment on {String(a.cancelled_at).slice(0, 10)}.</div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
