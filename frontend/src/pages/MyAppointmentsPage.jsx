import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import AppointmentCard from '../components/AppointmentCard';

const statuses = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];

export default function MyAppointmentsPage() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [visitType, setVisitType] = useState('All');
  const [cancelling, setCancelling] = useState({});

  useEffect(() => {
    if (role !== 'patient') return;
    const controller = new AbortController();
    api('/appointments/my', { token, signal: controller.signal })
      .then(data => setAppointments(data.appointments))
      .catch(error => {
        if (controller.signal.aborted) return;
        if (error.status === 401) {
          logout();
          navigate('/', { replace: true });
        } else {
          setError('Unable to load your appointments. Please try again.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [token, role, navigate, logout]);

  const visible = appointments.filter(appointment =>
    (status === 'All' || appointment.status === status) &&
    (visitType === 'All' || appointment.visitType === visitType),
  );

  async function cancel(appointmentNo) {
    const item = appointments.find(appointment => appointment.appointmentNo === appointmentNo);
    if (!item || cancelling[appointmentNo]) return;
    setCancelling(current => ({ ...current, [appointmentNo]: true }));
    setError('');
    try {
      const { appointment } = await api(`/appointments/${item._id}/cancel`, { method: 'PATCH', token });
      setAppointments(current => current.map(row => row._id === item._id ? appointment : row));
    } catch (error) {
      if (error.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else {
        setError(error.message);
      }
    } finally {
      setCancelling(current => ({ ...current, [appointmentNo]: false }));
    }
  }

  return (
    <section>
      <div className="page-heading split">
        <div><h1>My appointments</h1><p className="muted">See your clinic visits and track their status.</p></div>
        {role === 'patient' && <Link className="button" to="/book">Book a visit</Link>}
      </div>
      {role !== 'patient' ? <p className="notice">This page shows appointments for patient accounts.</p> : (
        <>
          <div className="filters panel">
            <label>Status<select value={status} onChange={event => setStatus(event.target.value)}>
              {statuses.map(value => <option key={value}>{value}</option>)}
            </select></label>
            <label>Visit type<select value={visitType} onChange={event => setVisitType(event.target.value)}>
              <option value="All">All</option><option value="in-person">In person</option><option value="video">Video</option>
            </select></label>
          </div>
          {loading && <p role="status">Loading appointments…</p>}
          {error && <p className="notice error" role="alert">{error}</p>}
          {!loading && !error && visible.length === 0 && <p className="notice">No appointments match these filters.</p>}
          <div className="appointment-list">
            {visible.map(item => (
              <AppointmentCard key={item._id} {...item} doctorName={item.doctorId?.name || 'Doctor unavailable'}
                onCancel={cancel} cancelling={cancelling[item.appointmentNo]} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
