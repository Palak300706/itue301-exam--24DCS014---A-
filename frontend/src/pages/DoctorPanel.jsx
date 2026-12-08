export default function DoctorPanel() {
  return (
    <section>
      <div className="page-heading"><h1>Doctor panel</h1><p className="muted">Manage the steps of a clinic visit.</p></div>
      <div className="panel doctor-tools">
        <h2>Appointment status updates</h2>
        <p className="muted">The demo uses the API to update a visit. See the README for the test steps.</p>
        <ol className="status-steps">
          <li>Booked</li><li>Checked in</li><li>In consultation</li><li>Completed</li>
        </ol>
      </div>
    </section>
  );
}
