import { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { EventCard } from '../../components/EventCard.jsx';

export function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEvents() {
      try {
        const response = await api.get('/events');
        setEvents(response.data);
      } catch (error) {
        console.error('Erro ao buscar eventos:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchEvents();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <p className="text-xl font-bold animate-pulse" style={{ color: 'var(--gold-400)' }}>Carregando confrontos...</p>
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="mb-10 relative">
        <div className="absolute right-0 top-0 opacity-10 pointer-events-none hidden md:block">
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
            <circle cx="60" cy="60" r="45" stroke="#D4A843" strokeWidth="1"/>
            <circle cx="60" cy="60" r="25" stroke="#D4A843" strokeWidth="0.5"/>
            <circle cx="60" cy="60" r="3" fill="#D4A843"/>
            <line x1="60" y1="5" x2="60" y2="40" stroke="#D4A843" strokeWidth="0.5"/>
            <line x1="60" y1="80" x2="60" y2="115" stroke="#D4A843" strokeWidth="0.5"/>
            <line x1="5" y1="60" x2="40" y2="60" stroke="#D4A843" strokeWidth="0.5"/>
            <line x1="80" y1="60" x2="115" y2="60" stroke="#D4A843" strokeWidth="0.5"/>
          </svg>
        </div>
        <p className="font-tactical text-sm font-semibold uppercase tracking-[0.2em] mb-2" style={{ color: 'var(--gold-500)' }}>
          Ao Vivo
        </p>
        <h1 className="font-tactical text-4xl font-black text-white uppercase tracking-tight">
          Confrontos <span className="gold-glow" style={{ color: 'var(--gold-400)' }}>Disponiveis</span>
        </h1>
        <p className="text-gray-500 mt-2 text-sm">Escolha sua partida e faca sua aposta.</p>
        <div className="mt-3 h-px w-24" style={{ background: 'linear-gradient(90deg, var(--gold-400), transparent)' }}></div>
      </div>

      {events.length === 0 ? (
        <div className="card-premium p-8 rounded-xl text-center">
          <p className="text-gray-500">Nenhum evento disponivel no momento.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}