import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function LoginPage() {
  const { login, user } = useAuth();
  const [registering, setRegistering] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to={user.role === 'doctor' ? '/doctor' : '/my-appointments'} replace />;

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setPending(true);
    try {
      if (registering) await api('/auth/register', { method: 'POST', body: form });
      await login(form.email, form.password);
    } catch (error) {
      setError(error.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="login panel">
      <h1>{registering ? 'Create a patient account' : 'Log in to MediSlot'}</h1>
      <p className="muted">Book a clinic visit and see the status of your appointments.</p>
      <form onSubmit={submit}>
        {registering && <label>Full name<input name="name" value={form.name} onChange={change} required /></label>}
        <label>Email<input name="email" type="email" autoComplete="email" value={form.email} onChange={change} required /></label>
        {registering && (
          <label>Phone number<input name="phone" type="tel" pattern="[0-9]{10}" title="Enter 10 digits"
            value={form.phone} onChange={change} required /></label>
        )}
        <label>Password<input name="password" type="password" value={form.password}
          autoComplete={registering ? 'new-password' : 'current-password'}
          minLength={registering ? 8 : undefined} onChange={change} required /></label>
        {error && <p className="notice error" role="alert">{error}</p>}
        <button disabled={pending}>{pending ? 'Please wait…' : registering ? 'Create account' : 'Log in'}</button>
      </form>
      <button className="quiet swap" disabled={pending} onClick={() => { setRegistering(!registering); setError(''); }}>
        {registering ? 'Already have an account? Log in' : 'New patient? Create an account'}
      </button>
    </section>
  );
}
