import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const { pathname } = useLocation();
  return (
    <header className="site-header">
      <nav className="nav" aria-label="Main">
        <Link className="brand" to={role === 'doctor' ? '/doctor' : user ? '/my-appointments' : '/'}>
          <span className="brand-mark" aria-hidden="true">+</span> MediSlot
        </Link>
        {user && (
          <div className="nav-links">
            {role === 'patient' && (
              <>
                <Link to="/book" aria-current={pathname === '/book' ? 'page' : undefined}>Book a visit</Link>
                <Link to="/my-appointments" aria-current={pathname === '/my-appointments' ? 'page' : undefined}>My appointments</Link>
              </>
            )}
            {role === 'doctor' && <Link to="/doctor" aria-current="page">Doctor panel</Link>}
            <button className="quiet light" onClick={logout}>Log out</button>
          </div>
        )}
      </nav>
    </header>
  );
}
