import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useBets } from '../context/BetContext.jsx';

export function EventCard({ event }) {
  const { user } = useAuth();
  const { placeBet } = useBets();

  const [isBetting, setIsBetting] = useState(false);
  const [betChoice, setBetChoice] = useState('');
  const [betAmount, setBetAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const statusConfig = {
    open: { label: 'Ao Vivo', className: 'badge-gold' },
    closed: { label: 'Encerrado', className: 'bg-red-400/10 text-red-400 border border-red-400/20' },
    finished: { label: 'Finalizado', className: 'bg-gray-800 text-gray-500 border border-gray-700' }
  };

  const oddsA = event.oddsA || 1.5;
  const oddsB = event.oddsB || 1.5;
  const selectedOdds = betChoice === 'teamA' ? oddsA : betChoice === 'teamB' ? oddsB : 0;
  const potentialReturn = betAmount && selectedOdds ? (Number(betAmount) * selectedOdds).toFixed(2) : '0.00';

  async function handleConfirmBet() {
    setMessage({ text: '', type: '' });
    const amount = Number(betAmount);

    if (!betChoice) return setMessage({ text: 'Escolha um time para apostar.', type: 'error' });
    if (amount <= 0 || isNaN(amount)) return setMessage({ text: 'Insira um valor valido.', type: 'error' });
    if (amount > user.balance) return setMessage({ text: 'Saldo insuficiente.', type: 'error' });

    setLoading(true);
    const result = await placeBet(event.id, betChoice, amount);
    if (result.success) {
      setMessage({ text: result.message, type: 'success' });
      setBetAmount('');
      setBetChoice('');
      setTimeout(() => setIsBetting(false), 2500);
    } else {
      setMessage({ text: result.message, type: 'error' });
    }
    setLoading(false);
  }

  const status = statusConfig[event.status] || statusConfig.open;

  return (
    <div className="card-premium rounded-xl p-6 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-center mb-5">
          <span className="font-tactical text-sm font-bold text-gray-500 uppercase tracking-[0.15em]">
            {event.game}
          </span>
          <span className={`text-xs font-bold px-3 py-1 rounded-full ${status.className}`}>
            {status.label}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <div className="text-center w-1/3">
            <h3 className="text-lg font-bold text-white truncate">{event.teamA}</h3>
            <span className="text-sm font-bold" style={{ color: 'var(--gold-400)' }}>{oddsA.toFixed(2)}x</span>
          </div>

          <div className="text-center w-1/3 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full flex items-center justify-center mb-1" style={{ border: '1px solid #2A2A35' }}>
              <span className="font-tactical text-sm font-bold text-gray-600">VS</span>
            </div>
            {event.status === 'finished' && (
              <>
                <span className="text-lg font-black text-emerald-400">{event.score}</span>
                <span className="text-xs text-gray-500">
                  {event.winner === 'teamA' ? event.teamA : event.teamB}
                </span>
              </>
            )}
          </div>

          <div className="text-center w-1/3">
            <h3 className="text-lg font-bold text-white truncate">{event.teamB}</h3>
            <span className="text-sm font-bold" style={{ color: 'var(--gold-400)' }}>{oddsB.toFixed(2)}x</span>
          </div>
        </div>
      </div>

      {event.status === 'open' && !isBetting && user?.role !== 'admin' && (
        <button
          onClick={() => setIsBetting(true)}
          className="btn-outline-gold w-full mt-6 py-2.5 rounded-lg text-sm uppercase tracking-wider"
        >
          Fazer Aposta
        </button>
      )}

      {isBetting && (
        <div className="mt-6 pt-4" style={{ borderTop: '1px solid #1A1A25' }}>
          <p className="text-gray-500 text-xs uppercase tracking-wider mb-3 text-center font-semibold">Quem vencera?</p>

          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setBetChoice('teamA')}
              className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${betChoice === 'teamA' ? 'text-black' : 'text-gray-400 hover:text-white'}`}
              style={betChoice === 'teamA' ? { background: 'linear-gradient(135deg, #D4A843, #B8922E)' } : { background: '#16161F', border: '1px solid #2A2A35' }}
            >
              {event.teamA} ({oddsA.toFixed(2)}x)
            </button>
            <button
              onClick={() => setBetChoice('teamB')}
              className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${betChoice === 'teamB' ? 'text-black' : 'text-gray-400 hover:text-white'}`}
              style={betChoice === 'teamB' ? { background: 'linear-gradient(135deg, #D4A843, #B8922E)' } : { background: '#16161F', border: '1px solid #2A2A35' }}
            >
              {event.teamB} ({oddsB.toFixed(2)}x)
            </button>
          </div>

          <div className="relative mb-2">
            <span className="absolute left-3 top-2.5 text-gray-500 font-bold text-sm">R$</span>
            <input
              type="number" placeholder="0.00" min="1"
              className="w-full pl-10 p-2 rounded-lg text-white focus:outline-none"
              style={{ background: '#16161F', border: '1px solid #2A2A35' }}
              onFocus={e => e.target.style.borderColor = 'var(--gold-500)'}
              onBlur={e => e.target.style.borderColor = '#2A2A35'}
              value={betAmount} onChange={(e) => setBetAmount(e.target.value)}
            />
          </div>

          {betChoice && betAmount > 0 && (
            <p className="text-xs text-center mb-3" style={{ color: 'var(--gold-400)' }}>
              Retorno potencial: <span className="font-bold">R$ {potentialReturn}</span>
            </p>
          )}

          {message.text && (
            <div className={`text-sm mb-3 text-center font-semibold ${message.type === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
              {message.text}
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={handleConfirmBet} disabled={loading}
              className="btn-gold flex-1 py-2 rounded-lg text-sm uppercase tracking-wider disabled:opacity-50"
            >
              {loading ? 'Processando...' : 'Confirmar'}
            </button>
            <button
              onClick={() => { setIsBetting(false); setMessage({text: '', type: ''}); }}
              className="px-4 rounded-lg text-gray-400 hover:text-white font-bold transition-colors"
              style={{ background: '#16161F', border: '1px solid #2A2A35' }}
            >
              X
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
