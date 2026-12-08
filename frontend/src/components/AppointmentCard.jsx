const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel, cancelling,
}) {
  const formattedDate = date.slice(0, 10).split('-').reverse().join('/');
  return (
    <article className="appointment-card">
      <div className="card-top">
        <div>
          <p className="booking-id">{appointmentNo}</p>
          <h2>{doctorName}</h2>
        </div>
        <span className={`pill ${statusColors[status]}`}>{status}</span>
      </div>
      <dl className="details">
        <div><dt>Date</dt><dd>{formattedDate}</dd></div>
        <div><dt>Time</dt><dd>{timeSlot}</dd></div>
        <div><dt>Visit type</dt><dd>{visitType === 'video' ? <span className="pill video">VIDEO</span> : 'In person'}</dd></div>
        <div><dt>Fee</dt><dd>₹{fee}</dd></div>
      </dl>
      {status === 'booked' && (
        <button className="quiet danger" disabled={cancelling} onClick={() => onCancel(appointmentNo)}>
          {cancelling ? 'Cancelling…' : 'Cancel'}
        </button>
      )}
    </article>
  );
}
