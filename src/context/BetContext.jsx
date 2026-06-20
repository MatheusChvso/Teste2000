import { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../services/api.js';
import { useAuth } from './AuthContext.jsx';

const BetContext = createContext({});

export function BetProvider({ children }) {
  const { user, updateUserBalance } = useAuth();
  const [bets, setBets] = useState([]);
  const [globalLoading, setGlobalLoading] = useState(false);

  async function syncBets() {
    if (!user) return;
    try {
      const response = await api.get('/bets');
      const userBets = response.data.filter(b => String(b.userId) === String(user.id));
      setBets(userBets);
    } catch (error) {
      console.error('Erro ao sincronizar apostas globais:', error);
    }
  }

  useEffect(() => {
    syncBets();
  }, [user]);

  async function placeBet(eventId, choice, amount) {
    if (!user) return { success: false, message: 'Usuario nao autenticado.' };
    if (amount > user.balance) return { success: false, message: 'Saldo insuficiente.' };

    setGlobalLoading(true);
    try {
      const eventRes = await api.get(`/events/${eventId}`);
      const event = eventRes.data;
      const odds = choice === 'teamA' ? (event.oddsA || 1.5) : (event.oddsB || 1.5);

      const betResponse = await api.post('/bets', {
        userId: user.id,
        eventId,
        choice,
        amount,
        odds,
        status: 'pending',
        payout: 0,
        createdAt: new Date().toISOString()
      });

      const newBalance = user.balance - amount;
      await api.patch(`/users/${user.id}`, { balance: newBalance });

      await api.post('/transactions', {
        userId: user.id,
        type: 'bet',
        amount: -amount,
        description: `Aposta: ${event.teamA} vs ${event.teamB} (${choice === 'teamA' ? event.teamA : event.teamB})`,
        createdAt: new Date().toISOString()
      });

      updateUserBalance(newBalance);
      setBets(prevBets => [...prevBets, betResponse.data]);

      return { success: true, message: `Aposta de R$ ${amount.toFixed(2)} registrada! Retorno potencial: R$ ${(amount * odds).toFixed(2)}` };
    } catch (error) {
      console.error('Erro ao processar aposta no contexto:', error);
      return { success: false, message: 'Erro na comunicacao com o servidor.' };
    } finally {
      setGlobalLoading(false);
    }
  }

  return (
    <BetContext.Provider value={{ bets, globalLoading, placeBet, syncBets }}>
      {children}
    </BetContext.Provider>
  );
}

export function useBets() {
  return useContext(BetContext);
}
