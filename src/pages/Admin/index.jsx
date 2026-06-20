import { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { settleEvent } from '../../services/settlementService.js';

export function Admin() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [settling, setSettling] = useState(null);
  const [settleMessage, setSettleMessage] = useState({ text: '', type: '' });

  const [formData, setFormData] = useState({
    game: '', teamA: '', teamB: '', oddsA: 1.5, oddsB: 1.5, status: 'open', score: '0-0', winner: null
  });
  const [editingId, setEditingId] = useState(null);
  const [resultData, setResultData] = useState({ eventId: null, winner: '', score: '' });

  const inputStyle = { background: '#16161F', border: '1px solid #2A2A35' };

  async function fetchEvents() {
    try { const r = await api.get('/events'); setEvents(r.data); }
    catch (e) { console.error('Erro ao buscar eventos', e); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchEvents(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingId) await api.put(`/events/${editingId}`, formData);
      else await api.post('/events', formData);
      setFormData({ game: '', teamA: '', teamB: '', oddsA: 1.5, oddsB: 1.5, status: 'open', score: '0-0', winner: null });
      setEditingId(null);
      fetchEvents();
    } catch (e) { console.error('Erro ao salvar evento', e); }
  }

  async function handleDelete(id) {
    if (window.confirm('Excluir este evento?')) {
      try { await api.delete(`/events/${id}`); fetchEvents(); }
      catch (e) { console.error('Erro ao excluir', e); }
    }
  }

  function handleEdit(event) {
    setFormData({ game: event.game, teamA: event.teamA, teamB: event.teamB, oddsA: event.oddsA || 1.5, oddsB: event.oddsB || 1.5, status: event.status, score: event.score, winner: event.winner });
    setEditingId(event.id);
  }

  async function toggleStatus(event) {
    const newStatus = event.status === 'open' ? 'closed' : 'open';
    try { await api.patch(`/events/${event.id}`, { status: newStatus }); fetchEvents(); }
    catch (e) { console.error('Erro ao atualizar status', e); }
  }

  function openSettleForm(event) {
    setResultData({ eventId: event.id, winner: '', score: event.score || '' });
    setSettling(event);
    setSettleMessage({ text: '', type: '' });
  }

  async function handleSettle(e) {
    e.preventDefault();
    if (!resultData.winner) return setSettleMessage({ text: 'Selecione o vencedor.', type: 'error' });
    setSettleMessage({ text: 'Processando resultado...', type: 'info' });
    try {
      const result = await settleEvent(resultData.eventId, resultData.winner, resultData.score);
      setSettleMessage({ text: `Resultado processado! ${result.processedBets} aposta(s) e ${result.processedChallenges} desafio(s) resolvidos.`, type: 'success' });
      setTimeout(() => { setSettling(null); setSettleMessage({ text: '', type: '' }); }, 3000);
      fetchEvents();
    } catch (e) {
      console.error('Erro ao processar resultado:', e);
      setSettleMessage({ text: 'Erro ao processar resultado.', type: 'error' });
    }
  }

  if (loading) return <div className="p-8 font-bold" style={{ color: 'var(--gold-400)' }}>Carregando painel...</div>;

  return (
    <div className="py-8 text-white">
      <div className="mb-8">
        <p className="font-tactical text-sm font-semibold uppercase tracking-[0.2em] mb-1" style={{ color: 'var(--gold-500)' }}>Administracao</p>
        <h1 className="font-tactical text-3xl font-black uppercase tracking-tight" style={{ color: 'var(--gold-400)' }}>Painel Admin</h1>
        <div className="mt-2 h-px w-16" style={{ background: 'linear-gradient(90deg, var(--gold-400), transparent)' }}></div>
      </div>

      <div className="card-premium rounded-xl p-6 mb-8">
        <h2 className="font-tactical text-base font-bold uppercase tracking-wider mb-4">{editingId ? 'Editar Evento' : 'Novo Evento'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input type="text" placeholder="Jogo (ex: CS2)" required className="p-2 rounded-lg text-white focus:outline-none" style={inputStyle} value={formData.game} onChange={e => setFormData({...formData, game: e.target.value})} />
            <input type="text" placeholder="Time A" required className="p-2 rounded-lg text-white focus:outline-none" style={inputStyle} value={formData.teamA} onChange={e => setFormData({...formData, teamA: e.target.value})} />
            <input type="text" placeholder="Time B" required className="p-2 rounded-lg text-white focus:outline-none" style={inputStyle} value={formData.teamB} onChange={e => setFormData({...formData, teamB: e.target.value})} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-gray-500 text-xs block mb-1 uppercase tracking-wider">Odds Time A</label>
              <input type="number" step="0.1" min="1.1" className="w-full p-2 rounded-lg text-white focus:outline-none" style={inputStyle} value={formData.oddsA} onChange={e => setFormData({...formData, oddsA: parseFloat(e.target.value) || 1.5})} />
            </div>
            <div>
              <label className="text-gray-500 text-xs block mb-1 uppercase tracking-wider">Odds Time B</label>
              <input type="number" step="0.1" min="1.1" className="w-full p-2 rounded-lg text-white focus:outline-none" style={inputStyle} value={formData.oddsB} onChange={e => setFormData({...formData, oddsB: parseFloat(e.target.value) || 1.5})} />
            </div>
            <div className="flex gap-2 items-end">
              <button type="submit" className="btn-gold flex-1 p-2 rounded-lg text-sm uppercase tracking-wider">
                {editingId ? 'Atualizar' : 'Criar'}
              </button>
              {editingId && (
                <button type="button" onClick={() => { setEditingId(null); setFormData({ game: '', teamA: '', teamB: '', oddsA: 1.5, oddsB: 1.5, status: 'open', score: '0-0', winner: null }); }} className="p-2 rounded-lg transition-colors text-gray-400 hover:text-white" style={{ background: '#16161F' }}>
                  Cancelar
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      {settling && (
        <div className="card-premium rounded-xl p-6 mb-8" style={{ borderColor: 'rgba(212, 168, 67, 0.3)' }}>
          <h2 className="font-tactical text-base font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--gold-400)' }}>
            Definir Resultado: {settling.teamA} vs {settling.teamB}
          </h2>
          <form onSubmit={handleSettle} className="space-y-4">
            <div>
              <label className="text-gray-500 text-xs block mb-2 uppercase tracking-wider">Vencedor</label>
              <div className="flex gap-2">
                <button type="button" onClick={() => setResultData({...resultData, winner: 'teamA'})}
                  className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${resultData.winner === 'teamA' ? 'text-black' : 'text-gray-400'}`}
                  style={resultData.winner === 'teamA' ? { background: 'linear-gradient(135deg, #D4A843, #B8922E)' } : inputStyle}>
                  {settling.teamA}
                </button>
                <button type="button" onClick={() => setResultData({...resultData, winner: 'teamB'})}
                  className={`flex-1 py-3 rounded-lg font-bold text-sm transition-all ${resultData.winner === 'teamB' ? 'text-black' : 'text-gray-400'}`}
                  style={resultData.winner === 'teamB' ? { background: 'linear-gradient(135deg, #D4A843, #B8922E)' } : inputStyle}>
                  {settling.teamB}
                </button>
              </div>
            </div>
            <div>
              <label className="text-gray-500 text-xs block mb-2 uppercase tracking-wider">Placar Final</label>
              <input type="text" placeholder="Ex: 16-12" className="w-full p-2 rounded-lg text-white focus:outline-none" style={inputStyle} value={resultData.score} onChange={e => setResultData({...resultData, score: e.target.value})} />
            </div>
            {settleMessage.text && (
              <div className={`p-3 rounded-lg text-sm font-semibold ${settleMessage.type === 'error' ? 'text-red-400 bg-red-400/10' : settleMessage.type === 'success' ? 'text-emerald-400 bg-emerald-400/10' : 'text-blue-400 bg-blue-400/10'}`}>
                {settleMessage.text}
              </div>
            )}
            <div className="flex gap-2">
              <button type="submit" className="btn-gold flex-1 py-2 rounded-lg text-sm uppercase tracking-wider">Confirmar Resultado</button>
              <button type="button" onClick={() => setSettling(null)} className="px-4 rounded-lg text-gray-400 hover:text-white transition-colors" style={{ background: '#16161F' }}>Cancelar</button>
            </div>
          </form>
        </div>
      )}

      <div className="card-premium rounded-xl overflow-hidden">
        <table className="w-full text-left table-premium">
          <thead style={{ background: '#16161F' }}>
            <tr>
              <th className="p-4">Jogo</th>
              <th className="p-4">Confronto</th>
              <th className="p-4">Odds</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Acoes</th>
            </tr>
          </thead>
          <tbody>
            {events.map(event => (
              <tr key={event.id} className="border-t border-gray-800/50 hover:bg-white/[0.02] transition-colors">
                <td className="p-4 font-bold text-gray-500 font-tactical uppercase tracking-wider">{event.game}</td>
                <td className="p-4">
                  {event.teamA} <span className="text-gray-600 mx-2">vs</span> {event.teamB}
                  {event.status === 'finished' && (
                    <span className="text-emerald-400 text-sm ml-2">({event.score} - {event.winner === 'teamA' ? event.teamA : event.teamB})</span>
                  )}
                </td>
                <td className="p-4 text-gray-400">{(event.oddsA || 1.5).toFixed(2)} / {(event.oddsB || 1.5).toFixed(2)}</td>
                <td className="p-4">
                  {event.status === 'finished' ? (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-800 text-gray-500 border border-gray-700">FINALIZADO</span>
                  ) : (
                    <button onClick={() => toggleStatus(event)}
                      className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${event.status === 'open' ? 'badge-gold hover:bg-amber-400/20' : 'bg-red-400/10 text-red-400 border-red-400/20 hover:bg-red-400/20'}`}>
                      {event.status === 'open' ? 'ABERTO' : 'ENCERRADO'}
                    </button>
                  )}
                </td>
                <td className="p-4 text-right space-x-3">
                  {event.status !== 'finished' && (
                    <>
                      <button onClick={() => openSettleForm(event)} className="font-semibold text-sm hover:underline" style={{ color: 'var(--gold-400)' }}>Resultado</button>
                      <button onClick={() => handleEdit(event)} className="text-blue-400 hover:text-blue-300 font-semibold text-sm hover:underline">Editar</button>
                    </>
                  )}
                  <button onClick={() => handleDelete(event.id)} className="text-red-400 hover:text-red-300 font-semibold text-sm hover:underline">Excluir</button>
                </td>
              </tr>
            ))}
            {events.length === 0 && (
              <tr><td colSpan="5" className="p-8 text-center text-gray-600">Nenhum evento cadastrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
