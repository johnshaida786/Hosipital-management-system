import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>See a doctor without the waiting-room phone call.</h1>
          <p className="lead">
            Pick a doctor, choose a time they have actually opened, and get your confirmation straight away.
            Doctors set their own hours, so every slot you see is real.
          </p>
          <div className="d-flex flex-wrap gap-2 mt-4">
            {user ? (
              <Link to={`/${user.role}`} className="btn btn-primary btn-lg">Go to my dashboard</Link>
            ) : (
              <>
                <Link to="/register/patient" className="btn btn-primary btn-lg">Create a patient account</Link>
                <Link to="/register/doctor" className="btn btn-outline-primary btn-lg">I am a doctor</Link>
              </>
            )}
          </div>

          <div className="day-ruler" aria-hidden="true">
            <div className="track">
              <span className="block taken"></span>
              <span className="block open"></span>
              <span className="block taken-2"></span>
            </div>
            <div className="labels"><span>8 AM</span><span>10 AM</span><span>12 PM</span><span>2 PM</span><span>4 PM</span><span>6 PM</span></div>
          </div>
        </div>
      </section>

      <section className="container pb-5">
        <h2 className="h3 mb-3">How booking works</h2>
        <ol className="steps">
          <li><h3>Choose a doctor</h3><p className="text-muted mb-0">Browse by name or specialization.</p></li>
          <li><h3>Pick an open slot</h3><p className="text-muted mb-0">Only times the doctor has opened are shown.</p></li>
          <li><h3>Get your confirmation</h3><p className="text-muted mb-0">The slot is yours. Cancel any time and it opens up again.</p></li>
        </ol>
      </section>

      <section className="container pb-5">
        <div className="row g-3">
          <div className="col-md-6">
            <div className="role-panel">
              <h2 className="h4">For patients</h2>
              <ul>
                <li>Book and cancel your own appointments</li>
                <li>See the status of every appointment</li>
                <li>Sign in with a password or a one-time code</li>
              </ul>
            </div>
          </div>
          <div className="col-md-6">
            <div className="role-panel">
              <h2 className="h4">For doctors</h2>
              <ul>
                <li>Open the hours you want to work</li>
                <li>See who is coming and why</li>
                <li>Know straight away when a visit is cancelled</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
