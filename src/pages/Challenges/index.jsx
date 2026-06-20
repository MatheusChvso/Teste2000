import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChallenges } from '../../context/ChallengeContext';
import { api } from '../../services/api';

export function Challenges() {
  const { user } = useAuth();
  const { challenges, createChallenge, acceptChallenge, cancelChallenge, loading } = useChallenges();
  const [events, setEvents] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [choice, setChoice] = useState('');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [createdLink, setCreatedLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState('available');

  useEffect(() => {
    api.get('/events').then(res => setEvents(res.data.filter(e => e.status === 'open'))).catch(() => {});
  }, []);

  const selectedEventData = events.find(e => e.id === selectedEvent);
  const inputStyle = { background: '#16161F', border: '1px solid #2A2A35' };

  async function handleCreate(e) {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    setCreatedLink('');
    const val = Number(amount);
    if (!selectedEvent) return setMessage({ text: 'Selecione uma partida.', type: 'error' });
    if (!choice) return setMessage({ text: 'Escolha um time.', type: 'error' });
    if (val <= 0 || isNaN(val)) return setMessage({ text: 'Valor invalido.', type: 'error' });

    const result = await createChallenge(selectedEvent, choice, val);
    if (result.success) {
      setCreatedLink(`${window.location.origin}/challenges/${result.challengeId}`);
      setMessage({ text: result.message, type: 'success' });
      setSelectedEvent(''); setChoice(''); setAmount('');
    } else {
      setMessage({ text: result.message, type: 'error' });
    }
  }

  async function handleAccept(challengeId) {
    const result = await acceptChallenge(challengeId);
    setMessage({ text: result.message, type: result.success ? 'success' : 'error' });
  }

  async function handleCancel(challengeId) {
    if (!window.confirm('Cancelar este desafio?')) return;
    const result = await cancelChallenge(challengeId);
    setMessage({ text: result.message, type: result.success ? 'success' : 'error' });
  }

  function copyLink() {
    navigator.clipboard.writeText(createdLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!user || user.role === 'admin') {
    return (
      <div className="py-8">
        <div className="card-premium rounded-xl p-8 text-center">
          <p className="text-gray-500">Funcionalidade exclusiva para jogadores.</p>
        </div>
      </div>
    );
  }

  const availableChallenges = challenges.filter(c => c.status === 'pending' && c.creatorId !== user.id);
  const myChallenges = challenges.filter(c => c.creatorId === user.id || c.opponentId === user.id);

  const statusLabels = { pending: 'Aguardando', active: 'Em andamento', finished: 'Finalizado', cancelled: 'Cancelado' };
  const statusColors = {
    pending: 'badge-gold',
    active: 'bg-purple-400/10 text-purple-400 border border-purple-400/20',
    finished: 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20',
    cancelled: 'bg-gray-800 text-gray-500 border border-gray-700'
  };

  return (
    <div className="py-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <p className="font-tactical text-sm font-semibold uppercase tracking-[0.2em] mb-1 text-purple-400">1v1</p>
          <h1 className="font-tactical text-3xl font-black text-white uppercase tracking-tight">
            Clutch <span className="text-purple-400">Challenge</span>
          </h1>
          <p className="text-gray-500 mt-1 text-sm">Desafie outros jogadores em apostas 1v1!</p>
          <div className="mt-2 h-px w-16" style={{ background: 'linear-gradient(90deg, #a855f7, transparent)' }}></div>
        </div>
        <button
          onClick={() => { setShowCreate(!showCreate); setCreatedLink(''); setMessage({ text: '', type: '' }); }}
          className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-6 py-3 rounded-lg transition-colors text-sm uppercase tracking-wider"
        >
          {showCreate ? 'Fechar' : 'Criar Desafio'}
        </button>
      </div>

      {message.text && (
        <div className={`mb-6 p-4 rounded-lg border text-sm font-semibold ${message.type === 'error' ? 'bg-red-400/10 border-red-400/20 text-red-400' : 'bg-emerald-400/10 border-emerald-400/20 text-emerald-400'}`}>
          {message.text}
        </div>
      )}

      {createdLink && (
        <div className="mb-6 rounded-lg p-4" style={{ background: 'rgba(168, 85, 247, 0.08)', border: '1px solid rgba(168, 85, 247, 0.2)' }}>
          <p className="text-purple-400 font-bold text-sm mb-2 uppercase tracking-wider">Link do desafio:</p>
          <div className="flex gap-2">
            <input type="text" readOnly value={createdLink} className="flex-1 p-2 rounded-lg text-white text-sm" style={inputStyle} />
            <button onClick={copyLink} className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-4 rounded-lg transition-colors text-sm">
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="card-premium rounded-xl p-6 mb-8" style={{ borderColor: 'rgba(168, 85, 247, 0.2)' }}>
          <h2 className="font-tactical text-base font-bold text-white uppercase tracking-wider mb-4">Criar Novo Desafio</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="text-gray-500 text-xs block mb-2 uppercase tracking-wider">Selecione a partida</label>
              <select value={selectedEvent} onChange={e => { setSelectedEvent(e.target.value); setChoice(''); }}
                className="w-full p-3 rounded-lg text-white focus:outline-none" style={inputStyle}>
                <option value="">Escolha uma partida...</option>
                {events.map(ev => (<option key={ev.id} value={ev.id}>{ev.game}: {ev.teamA} vs {ev.teamB}</option>))}
              </select>
            </div>
            {selectedEventData && (
              <div>
                <label className="text-gray-500 text-xs block mb-2 uppercase tracking-wider">Seu palpite</label>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setChoice('teamA')}
                    className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${choice === 'teamA' ? 'bg-purple-600 text-white' : 'text-gray-400'}`}
                    style={choice !== 'teamA' ? inputStyle : {}}>
                    {selectedEventData.teamA}
                  </button>
                  <button type="button" onClick={() => setChoice('teamB')}
                    className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${choice === 'teamB' ? 'bg-purple-600 text-white' : 'text-gray-400'}`}
                    style={choice !== 'teamB' ? inputStyle : {}}>
                    {selectedEventData.teamB}
                  </button>
                </div>
              </div>
            )}
            <div>
              <label className="text-gray-500 text-xs block mb-2 uppercase tracking-wider">Valor da aposta (R$)</label>
              <input type="number" min="1" placeholder="Ex: 100" value={amount} onChange={e => setAmount(e.target.value)}
                className="w-full p-3 rounded-lg text-white focus:outline-none" style={inputStyle} />
              <p className="text-gray-600 text-xs mt-1">Seu saldo: R$ {user.balance.toFixed(2)}</p>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-lg transition-colors text-sm uppercase tracking-wider disabled:opacity-50">
              {loading ? 'Criando...' : 'Criar Desafio'}
            </button>
          </form>
        </div>
      )}

      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('available')}
          className={`px-5 py-2 rounded-lg font-bold text-sm uppercase tracking-wider transition-all ${tab === 'available' ? 'bg-purple-600 text-white' : 'text-purple-400 border border-purple-400/30 hover:bg-purple-400/10'}`}>
          Disponiveis ({availableChallenges.length})
        </button>
        <button onClick={() => setTab('mine')}
          className={`px-5 py-2 rounded-lg font-bold text-sm uppercase tracking-wider transition-all ${tab === 'mine' ? 'bg-purple-600 text-white' : 'text-purple-400 border border-purple-400/30 hover:bg-purple-400/10'}`}>
          Meus Desafios ({myChallenges.length})
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tab === 'available' && (availableChallenges.length === 0 ? (
          <div className="col-span-full card-premium rounded-xl p-8 text-center">
            <p className="text-gray-600">Nenhum desafio disponivel no momento.</p>
          </div>
        ) : availableChallenges.map(c => (
          <ChallengeCard key={c.id} challenge={c} user={user} statusLabels={statusLabels} statusColors={statusColors}
            onAccept={() => handleAccept(c.id)} loading={loading} />
        )))}

        {tab === 'mine' && (myChallenges.length === 0 ? (
          <div className="col-span-full card-premium rounded-xl p-8 text-center">
            <p className="text-gray-600">Voce ainda nao criou ou aceitou nenhum desafio.</p>
          </div>
        ) : myChallenges.map(c => (
          <ChallengeCard key={c.id} challenge={c} user={user} statusLabels={statusLabels} statusColors={statusColors}
            onCancel={c.status === 'pending' && c.creatorId === user.id ? () => handleCancel(c.id) : null} loading={loading} />
        )))}
      </div>
    </div>
  );
}

function ChallengeCard({ challenge, user, statusLabels, statusColors, onAccept, onCancel, loading }) {
  const isCreator = challenge.creatorId === user?.id;
  const creatorTeam = challenge.creatorChoice === 'teamA' ? challenge.teamA : challenge.teamB;
  const opponentTeam = challenge.creatorChoice === 'teamA' ? challenge.teamB : challenge.teamA;

  return (
    <div className="card-premium rounded-xl p-6">
      <div className="flex justify-between items-center mb-3">
        <span className="font-tactical text-sm font-bold text-gray-500 uppercase tracking-[0.15em]">{challenge.game}</span>
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${statusColors[challenge.status]}`}>
          {statusLabels[challenge.status]}
        </span>
      </div>

      <p className="text-white font-bold text-center mb-4">{challenge.teamA} <span className="text-gray-600 mx-2">vs</span> {challenge.teamB}</p>

      <div className="space-y-2 mb-4 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Criador:</span>
          <span className="text-white font-semibold">{challenge.creatorUsername} ({creatorTeam})</span>
        </div>
        {challenge.opponentUsername && (
          <div className="flex justify-between">
            <span className="text-gray-500">Oponente:</span>
            <span className="text-white font-semibold">{challenge.opponentUsername} ({opponentTeam})</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-gray-500">Valor:</span>
          <span className="text-purple-400 font-bold">R$ {challenge.amount.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Pot total:</span>
          <span className="font-bold" style={{ color: 'var(--gold-400)' }}>R$ {(challenge.amount * 2).toFixed(2)}</span>
        </div>
      </div>

      {challenge.status === 'finished' && challenge.winnerId && (
        <div className={`text-center p-2 rounded-lg mb-3 ${challenge.winnerId === user?.id ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' : 'bg-red-400/10 text-red-400 border border-red-400/20'}`}>
          <span className="font-bold text-sm">{challenge.winnerId === user?.id ? 'Voce venceu!' : 'Voce perdeu'}</span>
        </div>
      )}

      {onAccept && challenge.status === 'pending' && !isCreator && (
        <button onClick={onAccept} disabled={loading}
          className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 rounded-lg transition-colors text-sm uppercase tracking-wider disabled:opacity-50">
          {loading ? 'Aceitando...' : `Aceitar (${opponentTeam})`}
        </button>
      )}

      {onCancel && (
        <button onClick={onCancel} disabled={loading}
          className="w-full bg-red-600/80 hover:bg-red-500 text-white font-bold py-2 rounded-lg transition-colors text-sm uppercase tracking-wider disabled:opacity-50 mt-2">
          Cancelar
        </button>
      )}
    </div>
  );
}