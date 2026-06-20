import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useBets } from '../../context/BetContext';
import { api } from '../../services/api';

export function History() {
  const { user } = useAuth();
  const { bets } = useBets();
  const [events, setEvents] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [tab, setTab] = useState('bets');

  useEffect(() => {
    if (!user) return;
    api.get('/events').then(res => {
      const map = {};
      res.data.forEach(e => { map[e.id] = e; });
      setEvents(map);
    }).catch(() => {});

    api.get('/transactions')
      .then(res => {
        const userTx = res.data
          .filter(t => String(t.userId) === String(user.id))
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setTransactions(userTx);
      })
      .catch(() => {});
  }, [user]);

  if (!user) return null;

  const sortedBets = [...bets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const statusLabels = { pending: 'Pendente', won: 'Vitoria', lost: 'Derrota' };
  const statusColors = {
    pending: 'badge-gold',
    won: 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20',
    lost: 'bg-red-400/10 text-red-400 border border-red-400/20'
  };

  const typeLabels = {
    bet: 'Aposta', win: 'Premio', bonus: 'Bonus',
    challenge_lock: 'Desafio', challenge_win: 'Premio P2P', challenge_refund: 'Reembolso'
  };

  return (
    <div className="py-8">
      <div className="mb-8">
        <p className="font-tactical text-sm font-semibold uppercase tracking-[0.2em] mb-1" style={{ color: 'var(--gold-500)' }}>Conta</p>
        <h1 className="font-tactical text-3xl font-black text-white uppercase tracking-tight">
          Meu <span style={{ color: 'var(--gold-400)' }}>Historico</span>
        </h1>
        <div className="mt-2 h-px w-16" style={{ background: 'linear-gradient(90deg, var(--gold-400), transparent)' }}></div>
      </div>

      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('bets')}
          className={`px-5 py-2 rounded-lg font-bold text-sm uppercase tracking-wider transition-all ${tab === 'bets' ? 'btn-gold' : 'btn-outline-gold'}`}>
          Apostas
        </button>
        <button onClick={() => setTab('transactions')}
          className={`px-5 py-2 rounded-lg font-bold text-sm uppercase tracking-wider transition-all ${tab === 'transactions' ? 'btn-gold' : 'btn-outline-gold'}`}>
          Movimentacoes
        </button>
      </div>

      {tab === 'bets' && (
        <div className="card-premium rounded-xl overflow-hidden">
          {sortedBets.length === 0 ? (
            <p className="p-8 text-center text-gray-600">Nenhuma aposta realizada ainda.</p>
          ) : (
            <table className="w-full text-left table-premium">
              <thead style={{ background: '#16161F' }}>
                <tr>
                  <th className="p-4">Evento</th>
                  <th className="p-4">Palpite</th>
                  <th className="p-4">Valor</th>
                  <th className="p-4">Odds</th>
                  <th className="p-4">Retorno</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Data</th>
                </tr>
              </thead>
              <tbody>
                {sortedBets.map(bet => {
                  const event = events[bet.eventId];
                  const teamName = event ? (bet.choice === 'teamA' ? event.teamA : event.teamB) : bet.choice;
                  const eventLabel = event ? `${event.teamA} vs ${event.teamB}` : bet.eventId;
                  return (
                    <tr key={bet.id} className="border-t border-gray-800/50 hover:bg-white/[0.02] transition-colors">
                      <td className="p-4 text-white">{eventLabel}</td>
                      <td className="p-4 font-semibold" style={{ color: 'var(--gold-400)' }}>{teamName}</td>
                      <td className="p-4 text-white">R$ {bet.amount.toFixed(2)}</td>
                      <td className="p-4 text-gray-400">{(bet.odds || 1.5).toFixed(2)}x</td>
                      <td className="p-4 font-bold">
                        {bet.status === 'won' ? (
                          <span className="text-emerald-400">R$ {(bet.payout || 0).toFixed(2)}</span>
                        ) : bet.status === 'lost' ? (
                          <span className="text-red-400">R$ 0.00</span>
                        ) : (
                          <span className="text-gray-500">R$ {(bet.amount * (bet.odds || 1.5)).toFixed(2)}</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${statusColors[bet.status]}`}>
                          {statusLabels[bet.status]}
                        </span>
                      </td>
                      <td className="p-4 text-gray-500">{new Date(bet.createdAt).toLocaleDateString('pt-BR')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'transactions' && (
        <div className="card-premium rounded-xl overflow-hidden">
          {transactions.length === 0 ? (
            <p className="p-8 text-center text-gray-600">Nenhuma movimentacao registrada.</p>
          ) : (
            <table className="w-full text-left table-premium">
              <thead style={{ background: '#16161F' }}>
                <tr>
                  <th className="p-4">Tipo</th>
                  <th className="p-4">Descricao</th>
                  <th className="p-4">Valor</th>
                  <th className="p-4">Data</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(t => (
                  <tr key={t.id} className="border-t border-gray-800/50 hover:bg-white/[0.02] transition-colors">
                    <td className="p-4">
                      <span className="text-xs font-bold px-2 py-1 rounded-full badge-gold">
                        {typeLabels[t.type] || t.type}
                      </span>
                    </td>
                    <td className="p-4 text-white">{t.description}</td>
                    <td className={`p-4 font-bold ${t.amount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {t.amount >= 0 ? '+' : ''}R$ {Math.abs(t.amount).toFixed(2)}
                    </td>
                    <td className="p-4 text-gray-500">
                      {new Date(t.createdAt).toLocaleDateString('pt-BR')} {new Date(t.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}