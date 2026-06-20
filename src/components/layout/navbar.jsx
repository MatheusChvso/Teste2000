import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="gold-border-b" style={{ background: 'linear-gradient(180deg, #0F0F18 0%, #0A0A12 100%)' }}>
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded crosshair flex items-center justify-center" style={{ border: '1.5px solid var(--gold-400)' }}>
            <span className="text-xs font-black" style={{ color: 'var(--gold-400)' }}>A</span>
          </div>
          <span className="font-tactical text-2xl font-bold tracking-wider">
            <span style={{ color: 'var(--gold-400)' }}>AIM</span>
            <span className="text-white">BET</span>
          </span>
        </Link>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-gray-300 hover:text-white"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        <div className={`${menuOpen ? 'flex' : 'hidden'} md:flex flex-col md:flex-row absolute md:relative top-16 md:top-0 left-0 md:left-auto w-full md:w-auto z-50 p-4 md:p-0 gap-4 md:gap-6 items-start md:items-center border-b md:border-0 border-gray-800`} style={{ background: menuOpen ? '#0F0F18' : 'transparent' }}>
          {user ? (
            <>
              {user.role === 'user' && (
                <>
                  <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="text-gray-400 hover:text-white transition-colors font-medium text-sm tracking-wide">
                    Dashboard
                  </Link>
                  <Link to="/challenges" onClick={() => setMenuOpen(false)} className="text-gray-400 hover:text-purple-400 transition-colors font-medium text-sm tracking-wide">
                    Clutch Challenge
                  </Link>
                  <Link to="/history" onClick={() => setMenuOpen(false)} className="text-gray-400 hover:text-white transition-colors font-medium text-sm tracking-wide">
                    Historico
                  </Link>
                </>
              )}

              <Link to="/ranking" onClick={() => setMenuOpen(false)} className="text-gray-400 hover:text-white transition-colors font-medium text-sm tracking-wide">
                Ranking
              </Link>

              {user.role === 'admin' && (
                <Link to="/admin" onClick={() => setMenuOpen(false)} className="text-gray-400 hover:text-white transition-colors font-medium text-sm tracking-wide">
                  Painel Admin
                </Link>
              )}

              <div className="flex items-center gap-1 px-3 py-1 rounded-lg" style={{ background: 'rgba(212, 168, 67, 0.1)', border: '1px solid rgba(212, 168, 67, 0.2)' }}>
                <span className="text-xs text-gray-400">R$</span>
                <span className="text-sm font-bold" style={{ color: 'var(--gold-400)' }}>{user.balance.toFixed(2)}</span>
              </div>

              <span className="text-sm text-gray-500">{user.username}</span>

              <button onClick={handleLogout} className="text-gray-500 hover:text-red-400 transition-colors text-sm font-medium">
                Sair
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="text-gray-400 hover:text-white transition-colors font-medium">
                Login
              </Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-gold px-5 py-2 rounded-lg text-sm">
                Cadastrar
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
