import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function Login() {
  const [tab, setTab] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    const result = await login(username, password);
    if (result.success) {
      if (result.bonus) {
        setSuccess('Bonus diario de R$ 50,00 creditado!');
        setTimeout(() => navigate('/'), 1500);
      } else {
        navigate('/');
      }
    } else {
      setError('Credenciais invalidas.');
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (username.length < 3) return setError('Usuario deve ter pelo menos 3 caracteres.');
    if (password.length < 3) return setError('Senha deve ter pelo menos 3 caracteres.');
    if (password !== confirmPassword) return setError('As senhas nao coincidem.');

    const result = await register(username, password);
    if (result.success) {
      setSuccess('Conta criada! R$ 500,00 de bonus creditados!');
      setTimeout(() => navigate('/'), 2000);
    } else {
      setError(result.message || 'Erro ao criar conta.');
    }
  }

  function switchTab(t) {
    setTab(t);
    setError('');
    setSuccess('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
  }

  return (
    <div className="login-page">
      <style>{`
        .login-page {
          position: fixed;
          inset: 0;
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .login-bg {
          position: absolute;
          inset: 0;
          background: url('/bg-login.jpg') center center / cover no-repeat;
          filter: blur(3px) brightness(0.35);
          transform: scale(1.05);
        }

        .login-bg-fallback {
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at 50% 30%, #1a2030 0%, #0a0c14 50%, #050608 100%);
        }

        .login-fog {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse at 30% 50%, rgba(100, 120, 150, 0.08) 0%, transparent 60%),
            radial-gradient(ellipse at 70% 60%, rgba(60, 80, 110, 0.06) 0%, transparent 50%);
        }

        .login-vignette {
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.7) 100%);
        }

        .login-overlay-gradient {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.1) 50%, rgba(0,0,0,0.5) 100%);
        }

        .login-card {
          position: relative;
          z-index: 10;
          width: 420px;
          max-width: 90vw;
          background: rgba(12, 12, 20, 0.85);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(212, 168, 67, 0.15);
          border-radius: 16px;
          padding: 2.5rem;
          box-shadow:
            0 25px 60px rgba(0, 0, 0, 0.6),
            0 0 40px rgba(212, 168, 67, 0.03),
            inset 0 1px 0 rgba(255, 255, 255, 0.03);
        }

        .login-card-glow {
          position: absolute;
          top: -1px;
          left: 50%;
          transform: translateX(-50%);
          width: 60%;
          height: 2px;
          background: linear-gradient(90deg, transparent, rgba(212, 168, 67, 0.4), transparent);
          border-radius: 2px;
        }

        .login-tabs {
          display: flex;
          gap: 0;
          margin-bottom: 1.5rem;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 8px;
          padding: 3px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .login-tab {
          flex: 1;
          padding: 10px;
          text-align: center;
          font-family: 'Rajdhani', sans-serif;
          font-weight: 700;
          font-size: 0.85rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.3s ease;
          background: transparent;
          color: #5a5a6a;
        }

        .login-tab.active {
          background: linear-gradient(135deg, #D4A843 0%, #B8922E 100%);
          color: #0A0A0F;
          box-shadow: 0 2px 10px rgba(212, 168, 67, 0.25);
        }

        .login-tab:not(.active):hover {
          color: #8a8a9a;
        }

        .login-input {
          width: 100%;
          padding: 14px 16px;
          background: rgba(22, 22, 31, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 10px;
          color: #fff;
          font-size: 0.9rem;
          outline: none;
          transition: all 0.3s ease;
          margin-bottom: 14px;
        }

        .login-input::placeholder {
          color: #3a3a4a;
        }

        .login-input:focus {
          border-color: rgba(212, 168, 67, 0.4);
          box-shadow: 0 0 15px rgba(212, 168, 67, 0.05);
        }

        .login-submit {
          width: 100%;
          padding: 14px;
          background: linear-gradient(135deg, #D4A843 0%, #B8922E 100%);
          color: #0A0A0F;
          font-family: 'Rajdhani', sans-serif;
          font-weight: 700;
          font-size: 0.9rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 4px;
        }

        .login-submit:hover {
          background: linear-gradient(135deg, #E5C258 0%, #D4A843 100%);
          box-shadow: 0 4px 20px rgba(212, 168, 67, 0.35);
          transform: translateY(-1px);
        }

        .login-submit:active {
          transform: translateY(0);
        }

        .login-divider {
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent);
          margin: 1.25rem 0;
        }

        .login-footer-text {
          text-align: center;
          font-size: 0.75rem;
          color: #3a3a4a;
          letter-spacing: 0.05em;
        }

        .login-crosshair {
          position: absolute;
          top: 20%;
          right: 10%;
          opacity: 0.04;
          pointer-events: none;
        }

        .login-particles {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .login-particle {
          position: absolute;
          width: 2px;
          height: 2px;
          background: rgba(212, 168, 67, 0.15);
          border-radius: 50%;
          animation: float-up linear infinite;
        }

        @keyframes float-up {
          0% { transform: translateY(100vh) scale(0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(-10vh) scale(1); opacity: 0; }
        }
      `}</style>

      <div className="login-bg-fallback" />
      <div className="login-bg" />
      <div className="login-fog" />
      <div className="login-overlay-gradient" />
      <div className="login-vignette" />

      <div className="login-particles">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="login-particle" style={{
            left: `${8 + i * 8}%`,
            animationDuration: `${8 + (i % 5) * 3}s`,
            animationDelay: `${(i % 7) * 1.5}s`,
            width: `${1 + (i % 3)}px`,
            height: `${1 + (i % 3)}px`
          }} />
        ))}
      </div>

      <svg className="login-crosshair" width="200" height="200" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="70" stroke="#D4A843" strokeWidth="0.5" fill="none"/>
        <circle cx="100" cy="100" r="40" stroke="#D4A843" strokeWidth="0.3" fill="none"/>
        <circle cx="100" cy="100" r="4" fill="#D4A843" opacity="0.3"/>
        <line x1="100" y1="15" x2="100" y2="55" stroke="#D4A843" strokeWidth="0.3"/>
        <line x1="100" y1="145" x2="100" y2="185" stroke="#D4A843" strokeWidth="0.3"/>
        <line x1="15" y1="100" x2="55" y2="100" stroke="#D4A843" strokeWidth="0.3"/>
        <line x1="145" y1="100" x2="185" y2="100" stroke="#D4A843" strokeWidth="0.3"/>
      </svg>

      <div className="login-card">
        <div className="login-card-glow" />

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: 48, height: 48, margin: '0 auto 12px',
            borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1.5px solid var(--gold-400)', position: 'relative'
          }}>
            <span style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, fontSize: 18, color: 'var(--gold-400)' }}>A</span>
            <div style={{
              position: 'absolute', width: 12, height: 12, border: '1px solid rgba(212,168,67,0.3)',
              borderRadius: '50%', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', pointerEvents: 'none'
            }}/>
          </div>
          <h1 style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: 28, fontWeight: 700, color: '#fff', letterSpacing: '0.1em', margin: 0 }}>
            <span style={{ color: 'var(--gold-400)' }}>AIM</span>BET
          </h1>
        </div>

        <div className="login-tabs">
          <button className={`login-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => switchTab('login')}>
            Entrar
          </button>
          <button className={`login-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => switchTab('register')}>
            Cadastrar
          </button>
        </div>

        {error && (
          <div style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.15)', borderRadius: 8, padding: '10px 14px', marginBottom: 14, textAlign: 'center' }}>
            <span style={{ color: '#f87171', fontSize: 13, fontWeight: 600 }}>{error}</span>
          </div>
        )}

        {success && (
          <div style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.15)', borderRadius: 8, padding: '10px 14px', marginBottom: 14, textAlign: 'center' }}>
            <span style={{ color: '#34d399', fontSize: 13, fontWeight: 600 }}>{success}</span>
          </div>
        )}

        <form onSubmit={tab === 'login' ? handleLogin : handleRegister}>
          <input
            type="text"
            placeholder="Nome de usuario"
            className="login-input"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          <input
            type="password"
            placeholder="Senha"
            className="login-input"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          {tab === 'register' && (
            <>
              <input
                type="password"
                placeholder="Confirmar senha"
                className="login-input"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
              />
              <div style={{ background: 'rgba(212,168,67,0.06)', border: '1px solid rgba(212,168,67,0.12)', borderRadius: 8, padding: '10px 14px', marginBottom: 14, textAlign: 'center' }}>
                <span style={{ color: 'var(--gold-400)', fontSize: 12, fontWeight: 600, letterSpacing: '0.05em' }}>
                  BONUS DE BOAS-VINDAS: R$ 500,00
                </span>
              </div>
            </>
          )}

          <button type="submit" className="login-submit">
            {tab === 'login' ? 'Acessar Plataforma' : 'Criar Conta'}
          </button>
        </form>


      </div>
    </div>
  );
}