import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';

const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { role, token, logout } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({ doctorId: '', date: '', timeSlot: '', visitType: 'in-person' });
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [appointmentNo, setAppointmentNo] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api('/doctors', { signal: controller.signal })
      .then(data => setDoctors(data.doctors))
      .catch(() => {
        if (!controller.signal.aborted) setLoadError('Unable to load doctors. Please refresh and try again.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const doctor = doctors.find(item => item._id === form.doctorId);
  const fee = doctor
    ? (form.visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee)
    : null;

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError('');
    setAppointmentNo('');
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setAppointmentNo('');
    setBooking(true);
    try {
      const { appointment } = await api('/appointments', { method: 'POST', token, body: form });
      setAppointmentNo(appointment.appointmentNo);
    } catch (error) {
      if (error.status === 401) logout();
      else setError(error.message);
    } finally {
      setBooking(false);
    }
  }

  return (
    <section>
      <div className="page-heading"><h1>Book a visit</h1><p className="muted">Choose a doctor and a time that works for you.</p></div>
      {role !== 'patient' && <p className="notice">Only patient accounts can book a visit.</p>}
      {role === 'patient' && loading && <p role="status">Loading doctors…</p>}
      {role === 'patient' && loadError && <p className="notice error" role="alert">{loadError}</p>}
      {role === 'patient' && !loading && !loadError && (
        <form className="panel booking" onSubmit={submit}>
          <label>Doctor
            <select name="doctorId" value={form.doctorId} onChange={change} required>
              <option value="">Choose a doctor</option>
              {doctors.map(item => (
                <option key={item._id} value={item._id} disabled={!item.isAvailable}>
                  {item.name} · {item.specialization}{item.isAvailable ? '' : ' (unavailable)'}
                </option>
              ))}
            </select>
          </label>
          <div className="fields">
            <label>Date<input type="date" name="date" min={new Date().toISOString().slice(0, 10)}
              value={form.date} onChange={change} required /></label>
            <label>Time slot<select name="timeSlot" value={form.timeSlot} onChange={change} required>
              <option value="">Choose a time</option>
              {timeSlots.map(slot => <option key={slot}>{slot}</option>)}
            </select></label>
          </div>
          <label>Visit type
            <select name="visitType" value={form.visitType} onChange={change}>
              <option value="in-person">In person</option>
              <option value="video">Video</option>
            </select>
          </label>
          <p className="fee" aria-live="polite">Payable fee: {fee === null ? '—' : `₹${fee}`}</p>
          {error && <p className="notice error" role="alert">{error}</p>}
          {appointmentNo && <div className="notice success" role="status">
            <strong>Visit booked.</strong> Booking number {appointmentNo}. <Link to="/my-appointments">See my appointments</Link>
          </div>}
          <button disabled={booking}>{booking ? 'Booking…' : 'Book appointment'}</button>
        </form>
      )}
    </section>
  );
}
