import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (username.length < 3) return setError('Nome de usuario deve ter pelo menos 3 caracteres.');
    if (password.length < 3) return setError('Senha deve ter pelo menos 3 caracteres.');
    if (password !== confirmPassword) return setError('As senhas nao coincidem.');

    const result = await register(username, password);
    if (result.success) {
      setSuccess('Conta criada! Voce recebeu R$ 500,00 de bonus de boas-vindas!');
      setTimeout(() => navigate('/'), 2000);
    } else {
      setError(result.message || 'Erro ao criar conta.');
    }
  }

  const inputStyle = { background: '#16161F', border: '1px solid #2A2A35' };

  return (
    <div className="flex justify-center items-center h-[80vh]">
      <form onSubmit={handleRegister} className="card-premium rounded-xl p-8 w-96" style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
        <div className="text-center mb-2">
          <h2 className="font-tactical text-2xl text-white font-bold tracking-wide">Criar Conta</h2>
        </div>
        <p className="text-center mb-6 text-sm" style={{ color: 'var(--gold-400)' }}>
          Ganhe R$ 500,00 de bonus ao se cadastrar!
        </p>

        {error && <p className="text-red-400 mb-4 text-center font-semibold text-sm">{error}</p>}
        {success && <p className="mb-4 text-center font-semibold text-sm text-emerald-400">{success}</p>}

        <input
          type="text" placeholder="Nome de usuario"
          className="w-full p-3 mb-4 rounded-lg text-white focus:outline-none transition-colors"
          style={inputStyle}
          onFocus={e => e.target.style.borderColor = 'var(--gold-500)'}
          onBlur={e => e.target.style.borderColor = '#2A2A35'}
          value={username} onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password" placeholder="Senha"
          className="w-full p-3 mb-4 rounded-lg text-white focus:outline-none transition-colors"
          style={inputStyle}
          onFocus={e => e.target.style.borderColor = 'var(--gold-500)'}
          onBlur={e => e.target.style.borderColor = '#2A2A35'}
          value={password} onChange={(e) => setPassword(e.target.value)}
        />
        <input
          type="password" placeholder="Confirmar senha"
          className="w-full p-3 mb-6 rounded-lg text-white focus:outline-none transition-colors"
          style={inputStyle}
          onFocus={e => e.target.style.borderColor = 'var(--gold-500)'}
          onBlur={e => e.target.style.borderColor = '#2A2A35'}
          value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <button type="submit" className="btn-gold w-full p-3 rounded-lg text-sm uppercase tracking-wider">
          Cadastrar
        </button>

        <p className="text-gray-500 text-sm text-center mt-5">
          Ja tem conta?{' '}
          <Link to="/login" className="font-semibold hover:underline" style={{ color: 'var(--gold-400)' }}>
            Entrar
          </Link>
        </p>
      </form>
    </div>
  );
}