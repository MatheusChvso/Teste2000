import { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../services/api.js';
import { useAuth } from './AuthContext.jsx';

const ChallengeContext = createContext({});

export function ChallengeProvider({ children }) {
  const { user, updateUserBalance, refreshUser } = useAuth();
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(false);

  async function syncChallenges() {
    if (!user) return;
    try {
      const response = await api.get('/challenges');
      setChallenges(response.data);
    } catch (error) {
      console.error('Erro ao buscar desafios:', error);
    }
  }

  useEffect(() => {
    syncChallenges();
  }, [user]);

  async function createChallenge(eventId, choice, amount) {
    if (!user) return { success: false, message: 'Usuario nao autenticado.' };
    if (amount > user.balance) return { success: false, message: 'Saldo insuficiente.' };

    setLoading(true);
    try {
      const eventRes = await api.get(`/events/${eventId}`);
      const event = eventRes.data;

      const challenge = await api.post('/challenges', {
        creatorId: user.id,
        creatorUsername: user.username,
        opponentId: null,
        opponentUsername: null,
        eventId,
        game: event.game,
        teamA: event.teamA,
        teamB: event.teamB,
        creatorChoice: choice,
        opponentChoice: null,
        amount,
        status: 'pending',
        winnerId: null,
        createdAt: new Date().toISOString(),
        acceptedAt: null,
        resolvedAt: null
      });

      const newBalance = user.balance - amount;
      await api.patch(`/users/${user.id}`, { balance: newBalance });
      await api.post('/transactions', {
        userId: user.id,
        type: 'challenge_lock',
        amount: -amount,
        description: `Clutch Challenge criado: ${event.teamA} vs ${event.teamB}`,
        createdAt: new Date().toISOString()
      });

      updateUserBalance(newBalance);
      await syncChallenges();

      return { success: true, challengeId: challenge.data.id, message: 'Desafio criado com sucesso!' };
    } catch (error) {
      console.error('Erro ao criar desafio:', error);
      return { success: false, message: 'Erro ao criar desafio.' };
    } finally {
      setLoading(false);
    }
  }

  async function acceptChallenge(challengeId) {
    if (!user) return { success: false, message: 'Usuario nao autenticado.' };

    setLoading(true);
    try {
      const challengeRes = await api.get(`/challenges/${challengeId}`);
      const challenge = challengeRes.data;

      if (challenge.status !== 'pending') {
        return { success: false, message: 'Este desafio nao esta mais disponivel.' };
      }
      if (challenge.creatorId === user.id) {
        return { success: false, message: 'Voce nao pode aceitar seu proprio desafio.' };
      }
      if (challenge.amount > user.balance) {
        return { success: false, message: 'Saldo insuficiente para aceitar o desafio.' };
      }

      const opponentChoice = challenge.creatorChoice === 'teamA' ? 'teamB' : 'teamA';

      await api.patch(`/challenges/${challengeId}`, {
        opponentId: user.id,
        opponentUsername: user.username,
        opponentChoice,
        status: 'active',
        acceptedAt: new Date().toISOString()
      });

      const newBalance = user.balance - challenge.amount;
      await api.patch(`/users/${user.id}`, { balance: newBalance });
      await api.post('/transactions', {
        userId: user.id,
        type: 'challenge_lock',
        amount: -challenge.amount,
        description: `Clutch Challenge aceito: ${challenge.teamA} vs ${challenge.teamB}`,
        createdAt: new Date().toISOString()
      });

      updateUserBalance(newBalance);
      await syncChallenges();

      return { success: true, message: 'Desafio aceito! Boa sorte!' };
    } catch (error) {
      console.error('Erro ao aceitar desafio:', error);
      return { success: false, message: 'Erro ao aceitar desafio.' };
    } finally {
      setLoading(false);
    }
  }

  async function cancelChallenge(challengeId) {
    if (!user) return { success: false, message: 'Usuario nao autenticado.' };

    setLoading(true);
    try {
      const challengeRes = await api.get(`/challenges/${challengeId}`);
      const challenge = challengeRes.data;

      if (challenge.creatorId !== user.id) {
        return { success: false, message: 'Apenas o criador pode cancelar o desafio.' };
      }
      if (challenge.status !== 'pending') {
        return { success: false, message: 'Desafio ja aceito, nao pode ser cancelado.' };
      }

      await api.patch(`/challenges/${challengeId}`, { status: 'cancelled' });

      const userRes = await api.get(`/users/${user.id}`);
      const currentBalance = userRes.data.balance;
      const newBalance = currentBalance + challenge.amount;
      await api.patch(`/users/${user.id}`, { balance: newBalance });
      await api.post('/transactions', {
        userId: user.id,
        type: 'challenge_refund',
        amount: challenge.amount,
        description: `Reembolso: desafio cancelado (${challenge.teamA} vs ${challenge.teamB})`,
        createdAt: new Date().toISOString()
      });

      updateUserBalance(newBalance);
      await syncChallenges();

      return { success: true, message: 'Desafio cancelado. Saldo reembolsado.' };
    } catch (error) {
      console.error('Erro ao cancelar desafio:', error);
      return { success: false, message: 'Erro ao cancelar desafio.' };
    } finally {
      setLoading(false);
    }
  }

  return (
    <ChallengeContext.Provider value={{ challenges, loading, createChallenge, acceptChallenge, cancelChallenge, syncChallenges }}>
      {children}
    </ChallengeContext.Provider>
  );
}

export function useChallenges() {
  return useContext(ChallengeContext);
}
