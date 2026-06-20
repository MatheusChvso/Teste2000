import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBets } from '../../context/BetContext';
import { api } from '../../services/api';

export function Dashboard() {
  const { user } = useAuth();
  const { bets } = useBets();
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState({ totalBets: 0, wins: 0, losses: 0, pending: 0, totalWagered: 0, totalPayout: 0 });

  useEffect(() => {
    if (!user) return;

    const wins = bets.filter(b => b.status === 'won');
    const losses = bets.filter(b => b.status === 'lost');
    const pending = bets.filter(b => b.status === 'pending');
    const totalWagered = bets.reduce((sum, b) => sum + b.amount, 0);
    const totalPayout = wins.reduce((sum, b) => sum + (b.payout || 0), 0);

    setStats({ totalBets: bets.length, wins: wins.length, losses: losses.length, pending: pending.length, totalWagered, totalPayout });

    api.get('/transactions')
      .then(res => {
        const userTx = res.data
          .filter(t => String(t.userId) === String(user.id))
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setTransactions(userTx.slice(0, 5));
      })
      .catch(() => {});
  }, [user, bets]);

  if (!user) return null;

  const winRate = stats.totalBets > 0 ? ((stats.wins / (stats.wins + stats.losses || 1)) * 100).toFixed(1) : '0.0';

  return (
    <div className="py-8">
      <div className="mb-8">
        <p className="font-tactical text-sm font-semibold uppercase tracking-[0.2em] mb-1" style={{ color: 'var(--gold-500)' }}>Dashboard</p>
        <h1 className="font-tactical text-3xl font-black text-white uppercase tracking-tight">
          Ola, <span style={{ color: 'var(--gold-400)' }}>{user.username}</span>
        </h1>
        <div className="mt-2 h-px w-16" style={{ background: 'linear-gradient(90deg, var(--gold-400), transparent)' }}></div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Saldo Atual" value={`R$ ${user.balance.toFixed(2)}`} gold />
        <StatCard label="Total Apostado" value={`R$ ${stats.totalWagered.toFixed(2)}`} />
        <StatCard label="Total Ganho" value={`R$ ${stats.totalPayout.toFixed(2)}`} />
        <StatCard label="Taxa de Vitoria" value={`${winRate}%`} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Apostas Totais" value={stats.totalBets} />
        <StatCard label="Vitorias" value={stats.wins} green />
        <StatCard label="Derrotas" value={stats.losses} red />
        <StatCard label="Pendentes" value={stats.pending} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-premium rounded-xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-tactical text-base font-bold text-white uppercase tracking-wider">Movimentacoes</h2>
            <Link to="/history" className="text-sm font-semibold hover:underline" style={{ color: 'var(--gold-400)' }}>Ver tudo</Link>
          </div>
          {transactions.length === 0 ? (
            <p className="text-gray-600 text-sm">Nenhuma movimentacao ainda.</p>
          ) : (
            <div className="space-y-3">
              {transactions.map(t => (
                <div key={t.id} className="flex justify-between items-center text-sm">
                  <div>
                    <span className="text-gray-300">{t.description}</span>
                    <p className="text-gray-600 text-xs">{new Date(t.createdAt).toLocaleDateString('pt-BR')}</p>
                  </div>
                  <span className={`font-bold ${t.amount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {t.amount >= 0 ? '+' : ''}R$ {Math.abs(t.amount).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-premium rounded-xl p-6">
          <h2 className="font-tactical text-base font-bold text-white uppercase tracking-wider mb-4">Acoes Rapidas</h2>
          <div className="space-y-3">
            <Link to="/" className="btn-gold block w-full py-3 rounded-lg text-center text-sm uppercase tracking-wider">
              Ver Confrontos
            </Link>
            <Link to="/challenges" className="block w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-lg text-center text-sm uppercase tracking-wider transition-colors">
              Clutch Challenge
            </Link>
            <Link to="/ranking" className="btn-outline-gold block w-full py-3 rounded-lg text-center text-sm uppercase tracking-wider">
              Ver Ranking
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, gold, green, red }) {
  const valueColor = gold ? 'var(--gold-400)' : green ? '#34d399' : red ? '#f87171' : '#fff';
  return (
    <div className="stat-card">
      <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold mb-1">{label}</p>
      <p className="text-2xl font-black" style={{ color: valueColor }}>{value}</p>
    </div>
  );
}