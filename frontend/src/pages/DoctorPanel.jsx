import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';

const activeStatuses = ['booked', 'checked-in', 'in-consultation', 'completed'];

const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

const nextStatusLabel = {
  booked: 'Mark checked-in',
  'checked-in': 'Start consultation',
  'in-consultation': 'Mark completed',
};

const allStatuses = ['All', ...activeStatuses, 'cancelled'];

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updating, setUpdating] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    api('/appointments/doctor', { token, signal: controller.signal })
      .then(data => {
        setDoctor(data.doctor);
        setAppointments(data.appointments);
      })
      .catch(err => {
        if (controller.signal.aborted) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
        } else {
          setError(err.message || 'Unable to load your appointments. Please try again.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [token, logout, navigate]);

  async function advance(appointment) {
    const current = activeStatuses.indexOf(appointment.status);
    const nextStatus = activeStatuses[current + 1];
    if (!nextStatus || updating[appointment._id]) return;

    setUpdating(prev => ({ ...prev, [appointment._id]: true }));
    setError('');
    try {
      const { appointment: updated } = await api(`/appointments/${appointment._id}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });
      setAppointments(prev =>
        prev.map(item => item._id === appointment._id ? { ...item, status: updated.status } : item),
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else {
        setError(err.message || 'Failed to update status. Please try again.');
      }
    } finally {
      setUpdating(prev => ({ ...prev, [appointment._id]: false }));
    }
  }

  const visible = appointments.filter(item =>
    statusFilter === 'All' || item.status === statusFilter,
  );

  return (
    <section>
      <div className="page-heading">
        <h1>Doctor panel</h1>
        <p className="muted">
          {doctor ? `Welcome, ${doctor.name} · ${doctor.specialization}` : 'Manage the steps of a clinic visit.'}
        </p>
      </div>

      {loading && <p role="status">Loading your appointments…</p>}
      {error && <p className="notice error" role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <div className="filters panel" style={{ marginBottom: '16px' }}>
            <label>
              Status
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                {allStatuses.map(s => <option key={s}>{s}</option>)}
              </select>
            </label>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <p className="muted" style={{ fontSize: '.88rem' }}>
                {visible.length} appointment{visible.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>

          {visible.length === 0 && (
            <p className="notice">No appointments match this filter.</p>
          )}

          <div className="appointment-list">
            {visible.map(item => {
              const patient = item.patientId;
              const formattedDate = item.date.slice(0, 10).split('-').reverse().join('/');
              const canAdvance = nextStatusLabel[item.status] !== undefined;
              return (
                <article key={item._id} className="appointment-card">
                  <div className="card-top">
                    <div>
                      <p className="booking-id">{item.appointmentNo}</p>
                      <h2>{patient?.name || 'Patient'}</h2>
                    </div>
                    <span className={`pill ${statusColors[item.status] || 'grey'}`}>{item.status}</span>
                  </div>
                  <dl className="details">
                    <div><dt>Date</dt><dd>{formattedDate}</dd></div>
                    <div><dt>Time</dt><dd>{item.timeSlot}</dd></div>
                    <div>
                      <dt>Visit type</dt>
                      <dd>{item.visitType === 'video' ? <span className="pill video">VIDEO</span> : 'In person'}</dd>
                    </div>
                    <div><dt>Fee</dt><dd>₹{item.fee}</dd></div>
                    {patient?.phone && <div><dt>Phone</dt><dd>{patient.phone}</dd></div>}
                    {patient?.email && <div><dt>Email</dt><dd>{patient.email}</dd></div>}
                  </dl>
                  {canAdvance && (
                    <button
                      className="quiet"
                      disabled={!!updating[item._id]}
                      onClick={() => advance(item)}
                      style={{ marginTop: '14px' }}
                    >
                      {updating[item._id] ? 'Updating…' : nextStatusLabel[item.status]}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
