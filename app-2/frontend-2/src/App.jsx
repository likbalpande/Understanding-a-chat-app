import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth.js';
import GetIn from './pages/GetIn.jsx';
import Chat from './pages/Chat.jsx';

export default function App() {
  const { user, loading, getIn, logout } = useAuth();

  if (loading) {
    return (
      <div className="flex h-dvh items-center justify-center text-gray-500">
        Loading…
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/get-in"
        element={user ? <Navigate to="/" replace /> : <GetIn onGetIn={getIn} />}
      />
      <Route
        path="/"
        element={
          user ? (
            <Chat username={user} onLogout={logout} />
          ) : (
            <Navigate to="/get-in" replace />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
