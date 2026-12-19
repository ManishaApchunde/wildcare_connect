import { Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Auth from './pages/Auth.jsx';
import Cases from './pages/Cases.jsx';
import Report from './pages/Report.jsx';

function Private({ children, role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="bar">
        <NavLink to="/" className="brand">WildCare Connect</NavLink>
        <nav>
          {user && <NavLink to="/" end>All cases</NavLink>}
          {user?.role === 'reporter' && <NavLink to="/report">Report an animal</NavLink>}
          {user && <NavLink to="/mine">{user.role === 'rescuer' ? 'My rescues' : 'My reports'}</NavLink>}
          {user ? (
            <button className="link" onClick={logout}>Log out ({user.name})</button>
          ) : (
            <NavLink to="/login">Log in</NavLink>
          )}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/login" element={<Auth />} />
          <Route path="/" element={<Private><Cases /></Private>} />
          <Route path="/mine" element={<Private><Cases mine /></Private>} />
          <Route path="/report" element={<Private role="reporter"><Report /></Private>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
