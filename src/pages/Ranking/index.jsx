import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export function Ranking() {
  const { user } = useAuth();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRanking() {
      try {
        const response = await api.get('/users');
        const users = response.data
          .filter(u => u.role === 'user')
          .map(u => ({
            id: u.id,
            username: u.username,
            balance: u.balance || 0,
            totalWins: u.totalWins || 0,
            totalLosses: u.totalLosses || 0,
            totalProfit: u.totalProfit || 0,
            winRate: (u.totalWins || 0) + (u.totalLosses || 0) > 0
              ? (((u.totalWins || 0) / ((u.totalWins || 0) + (u.totalLosses || 0))) * 100).toFixed(1)
              : '0.0'
          }))
          .sort((a, b) => b.totalProfit - a.totalProfit);
        setPlayers(users);
      } catch (error) {
        console.error('Erro ao buscar ranking:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchRanking();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <p className="text-xl font-bold animate-pulse" style={{ color: 'var(--gold-400)' }}>Carregando ranking...</p>
      </div>
    );
  }

  const medalColors = ['var(--gold-400)', '#A0AEC0', '#CD7F32'];
  const medalBorders = ['rgba(212, 168, 67, 0.4)', 'rgba(160, 174, 192, 0.3)', 'rgba(205, 127, 50, 0.3)'];

  return (
    <div className="py-8">
      <div className="mb-8">
        <p className="font-tactical text-sm font-semibold uppercase tracking-[0.2em] mb-1" style={{ color: 'var(--gold-500)' }}>Leaderboard</p>
        <h1 className="font-tactical text-3xl font-black text-white uppercase tracking-tight">
          Ranking <span className="gold-glow" style={{ color: 'var(--gold-400)' }}>Global</span>
        </h1>
        <div className="mt-2 h-px w-16" style={{ background: 'linear-gradient(90deg, var(--gold-400), transparent)' }}></div>
      </div>

      {players.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {players.slice(0, 3).map((player, index) => (
            <div
              key={player.id}
              className="card-premium rounded-xl p-6 text-center relative overflow-hidden"
              style={player.id === user?.id ? { borderColor: 'var(--gold-400)' } : {}}
            >
              <span className="font-tactical text-4xl font-black" style={{ color: medalColors[index] }}>#{index + 1}</span>
              <h3 className="text-xl font-bold text-white mt-2">{player.username}</h3>
              {player.id === user?.id && (
                <span className="text-xs font-bold" style={{ color: 'var(--gold-400)' }}>(voce)</span>
              )}
              <div className="mt-4 space-y-1">
                <p className="text-sm text-gray-500">
                  Lucro: <span className={`font-bold ${player.totalProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    R$ {player.totalProfit.toFixed(2)}
                  </span>
                </p>
                <p className="text-sm text-gray-500">
                  Vitorias: <span className="text-white font-bold">{player.totalWins}</span>
                </p>
                <p className="text-sm text-gray-500">
                  Taxa: <span className="text-white font-bold">{player.winRate}%</span>
                </p>
              </div>
              <div className="absolute top-0 right-0 w-16 h-16 opacity-5" style={{ background: `radial-gradient(circle at top right, ${medalColors[index]}, transparent)` }}></div>
            </div>
          ))}
        </div>
      )}

      <div className="card-premium rounded-xl overflow-hidden">
        <table className="w-full text-left table-premium">
          <thead style={{ background: '#16161F' }}>
            <tr>
              <th className="p-4">#</th>
              <th className="p-4">Jogador</th>
              <th className="p-4">Vitorias</th>
              <th className="p-4">Derrotas</th>
              <th className="p-4">Taxa</th>
              <th className="p-4">Lucro Total</th>
              <th className="p-4">Saldo</th>
            </tr>
          </thead>
          <tbody>
            {players.map((player, index) => (
              <tr
                key={player.id}
                className={`border-t border-gray-800/50 transition-colors ${
                  player.id === user?.id ? 'bg-amber-500/[0.03]' : 'hover:bg-white/[0.02]'
                }`}
              >
                <td className="p-4">
                  <span className="font-tactical font-black text-lg" style={{ color: index < 3 ? medalColors[index] : '#4B4B5B' }}>
                    {index + 1}
                  </span>
                </td>
                <td className="p-4 text-white font-semibold">
                  {player.username}
                  {player.id === user?.id && <span className="text-xs ml-2" style={{ color: 'var(--gold-400)' }}>(voce)</span>}
                </td>
                <td className="p-4 text-emerald-400 font-bold">{player.totalWins}</td>
                <td className="p-4 text-red-400 font-bold">{player.totalLosses}</td>
                <td className="p-4 text-white">{player.winRate}%</td>
                <td className={`p-4 font-bold ${player.totalProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  R$ {player.totalProfit.toFixed(2)}
                </td>
                <td className="p-4 text-gray-400">R$ {player.balance.toFixed(2)}</td>
              </tr>
            ))}
            {players.length === 0 && (
              <tr><td colSpan="7" className="p-8 text-center text-gray-600">Nenhum jogador registrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}