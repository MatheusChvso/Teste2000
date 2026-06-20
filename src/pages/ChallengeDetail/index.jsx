import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useChallenges } from '../../context/ChallengeContext';
import { api } from '../../services/api';

export function ChallengeDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { acceptChallenge, loading } = useChallenges();
  const [challenge, setChallenge] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    api.get(`/challenges/${id}`).then(res => setChallenge(res.data)).catch(() => setChallenge(null)).finally(() => setFetchLoading(false));
  }, [id]);

  async function handleAccept() {
    setMessage({ text: '', type: '' });
    const result = await acceptChallenge(id);
    if (result.success) {
      setMessage({ text: result.message, type: 'success' });
      const res = await api.get(`/challenges/${id}`);
      setChallenge(res.data);
    } else {
      setMessage({ text: result.message, type: 'error' });
    }
  }

  if (fetchLoading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <p className="text-xl font-bold animate-pulse text-purple-400">Carregando desafio...</p>
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="py-8">
        <div className="card-premium rounded-xl p-8 text-center">
          <p className="text-gray-500 text-lg mb-4">Desafio nao encontrado.</p>
          <Link to="/challenges" className="text-purple-400 hover:underline font-semibold">Voltar aos desafios</Link>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-8">
        <div className="card-premium rounded-xl p-8 text-center max-w-lg mx-auto" style={{ borderColor: 'rgba(168, 85, 247, 0.2)' }}>
          <h2 className="font-tactical text-2xl font-black text-white mb-4 uppercase tracking-wide">Clutch Challenge</h2>
          <p className="text-gray-500 mb-6">Voce recebeu um desafio! Faca login para aceitar.</p>
          <div className="rounded-lg p-4 mb-6" style={{ background: '#16161F' }}>
            <p className="text-white font-bold">{challenge.game}: {challenge.teamA} vs {challenge.teamB}</p>
            <p className="text-purple-400 font-bold text-xl mt-2">R$ {challenge.amount.toFixed(2)}</p>
            <p className="text-gray-500 text-sm mt-1">por {challenge.creatorUsername}</p>
          </div>
          <div className="flex gap-3 justify-center">
            <Link to="/login" className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-6 py-3 rounded-lg transition-colors text-sm uppercase tracking-wider">Fazer Login</Link>
            <Link to="/register" className="btn-outline-gold px-6 py-3 rounded-lg text-sm uppercase tracking-wider">Criar Conta</Link>
          </div>
        </div>
      </div>
    );
  }

  const creatorTeam = challenge.creatorChoice === 'teamA' ? challenge.teamA : challenge.teamB;
  const opponentTeam = challenge.creatorChoice === 'teamA' ? challenge.teamB : challenge.teamA;
  const isCreator = challenge.creatorId === user.id;
  const canAccept = challenge.status === 'pending' && !isCreator && user.role !== 'admin';

  const statusLabels = { pending: 'Aguardando oponente', active: 'Em andamento', finished: 'Finalizado', cancelled: 'Cancelado' };
  const statusColors = {
    pending: 'badge-gold',
    active: 'bg-purple-400/10 text-purple-400 border border-purple-400/20',
    finished: 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20',
    cancelled: 'bg-gray-800 text-gray-500 border border-gray-700'
  };

  return (
    <div className="py-8 max-w-2xl mx-auto">
      <Link to="/challenges" className="text-purple-400 hover:underline text-sm font-semibold mb-4 inline-block">&larr; Voltar</Link>

      <div className="card-premium rounded-xl p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="font-tactical text-2xl font-black text-white uppercase tracking-wide">Clutch <span className="text-purple-400">Challenge</span></h1>
          <span className={`text-sm font-bold px-3 py-1 rounded-full ${statusColors[challenge.status]}`}>{statusLabels[challenge.status]}</span>
        </div>

        <div className="rounded-lg p-6 mb-6" style={{ background: '#16161F' }}>
          <p className="text-gray-500 text-xs uppercase tracking-wider mb-3 font-tactical">{challenge.game}</p>
          <div className="flex justify-between items-center">
            <div className="text-center flex-1">
              <h3 className={`text-xl font-bold ${challenge.creatorChoice === 'teamA' ? 'text-purple-400' : 'text-white'}`}>{challenge.teamA}</h3>
              {challenge.creatorChoice === 'teamA' && <span className="text-xs text-purple-400">{challenge.creatorUsername}</span>}
              {challenge.opponentChoice === 'teamA' && challenge.opponentUsername && <span className="text-xs text-blue-400">{challenge.opponentUsername}</span>}
            </div>
            <div className="text-center px-4">
              <span className="font-tactical text-2xl font-black text-gray-600">VS</span>
            </div>
            <div className="text-center flex-1">
              <h3 className={`text-xl font-bold ${challenge.creatorChoice === 'teamB' ? 'text-purple-400' : 'text-white'}`}>{challenge.teamB}</h3>
              {challenge.creatorChoice === 'teamB' && <span className="text-xs text-purple-400">{challenge.creatorUsername}</span>}
              {challenge.opponentChoice === 'teamB' && challenge.opponentUsername && <span className="text-xs text-blue-400">{challenge.opponentUsername}</span>}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="stat-card text-center">
            <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Valor por jogador</p>
            <p className="text-2xl font-black text-purple-400">R$ {challenge.amount.toFixed(2)}</p>
          </div>
          <div className="stat-card text-center">
            <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Pot total</p>
            <p className="text-2xl font-black" style={{ color: 'var(--gold-400)' }}>R$ {(challenge.amount * 2).toFixed(2)}</p>
          </div>
        </div>

        {challenge.status === 'finished' && challenge.winnerId && (
          <div className={`text-center p-4 rounded-lg mb-6 ${challenge.winnerId === user.id ? 'bg-emerald-400/10 border border-emerald-400/20' : 'bg-red-400/10 border border-red-400/20'}`}>
            <p className={`text-xl font-black ${challenge.winnerId === user.id ? 'text-emerald-400' : 'text-red-400'}`}>
              {challenge.winnerId === user.id ? `Voce venceu R$ ${(challenge.amount * 2).toFixed(2)}!` : 'Voce perdeu este desafio.'}
            </p>
          </div>
        )}

        {message.text && (
          <div className={`p-4 rounded-lg border text-sm font-semibold mb-6 ${message.type === 'error' ? 'bg-red-400/10 border-red-400/20 text-red-400' : 'bg-emerald-400/10 border-emerald-400/20 text-emerald-400'}`}>
            {message.text}
          </div>
        )}

        {canAccept && (
          <div className="space-y-3">
            <p className="text-gray-500 text-sm text-center">
              {challenge.creatorUsername} apostou em <span className="text-purple-400 font-bold">{creatorTeam}</span>.
              Ao aceitar, voce apostara em <span className="text-blue-400 font-bold">{opponentTeam}</span>.
            </p>
            <button onClick={handleAccept} disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-lg transition-colors text-sm uppercase tracking-wider disabled:opacity-50">
              {loading ? 'Aceitando...' : `Aceitar (R$ ${challenge.amount.toFixed(2)} em ${opponentTeam})`}
            </button>
          </div>
        )}

        {isCreator && challenge.status === 'pending' && (
          <p className="text-sm text-center" style={{ color: 'var(--gold-400)' }}>Aguardando um oponente aceitar seu desafio.</p>
        )}
      </div>
    </div>
  );
}
