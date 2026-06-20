import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { BetProvider } from './context/BetContext.jsx';
import { ChallengeProvider } from './context/ChallengeContext.jsx';
import { Navbar } from './components/layout/Navbar.jsx';
import { ProtectedRoute } from './components/layout/ProtectedRoute.jsx';
import { Login } from './pages/Login/index.jsx';
import { Register } from './pages/Register/index.jsx';
import { Home } from './pages/Home/index.jsx';
import { Dashboard } from './pages/Dashboard/index.jsx';
import { History } from './pages/History/index.jsx';
import { Ranking } from './pages/Ranking/index.jsx';
import { Challenges } from './pages/Challenges/index.jsx';
import { ChallengeDetail } from './pages/ChallengeDetail/index.jsx';
import { Admin } from './pages/Admin/index.jsx';

function AppLayout() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="min-h-screen font-sans bg-pattern" style={{ backgroundColor: '#0A0A0F' }}>
      {!isAuthPage && <Navbar />}
      {isAuthPage ? (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Login />} />
        </Routes>
      ) : (
        <main className="container mx-auto px-4">
          <Routes>
            <Route path="/challenges/:id" element={<ChallengeDetail />} />

            <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
            <Route path="/ranking" element={<ProtectedRoute><Ranking /></ProtectedRoute>} />
            <Route path="/challenges" element={<ProtectedRoute><Challenges /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute roleRequired="admin"><Admin /></ProtectedRoute>} />
          </Routes>
        </main>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BetProvider>
        <ChallengeProvider>
          <Router>
            <AppLayout />
          </Router>
        </ChallengeProvider>
      </BetProvider>
    </AuthProvider>
  );
}
