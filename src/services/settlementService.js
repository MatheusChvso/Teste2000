import { api } from './api.js';

export async function settleEvent(eventId, winner, score) {
  const event = (await api.get(`/events/${eventId}`)).data;

  await api.patch(`/events/${eventId}`, {
    status: 'finished',
    winner,
    score
  });

  const betsRes = await api.get('/bets');
  const eventBets = betsRes.data.filter(b => String(b.eventId) === String(eventId) && b.status === 'pending');

  for (const bet of eventBets) {
    const isWinner = bet.choice === winner;
    const odds = bet.odds || (bet.choice === 'teamA' ? (event.oddsA || 1.5) : (event.oddsB || 1.5));
    const payout = isWinner ? Math.round(bet.amount * odds * 100) / 100 : 0;

    await api.patch(`/bets/${bet.id}`, {
      status: isWinner ? 'won' : 'lost',
      payout
    });

    if (isWinner) {
      const userRes = await api.get(`/users/${bet.userId}`);
      const userData = userRes.data;
      const newBalance = userData.balance + payout;
      const profit = payout - bet.amount;

      await api.patch(`/users/${bet.userId}`, {
        balance: newBalance,
        totalWins: (userData.totalWins || 0) + 1,
        totalProfit: (userData.totalProfit || 0) + profit
      });

      await api.post('/transactions', {
        userId: bet.userId,
        type: 'win',
        amount: payout,
        description: `Vitoria: ${event.teamA} vs ${event.teamB} (${winner === 'teamA' ? event.teamA : event.teamB})`,
        createdAt: new Date().toISOString()
      });
    } else {
      const userRes = await api.get(`/users/${bet.userId}`);
      const userData = userRes.data;
      await api.patch(`/users/${bet.userId}`, {
        totalLosses: (userData.totalLosses || 0) + 1,
        totalProfit: (userData.totalProfit || 0) - bet.amount
      });
    }
  }

  const challengesRes = await api.get('/challenges');
  const eventChallenges = challengesRes.data.filter(c => String(c.eventId) === String(eventId));
  const activeChallenges = eventChallenges.filter(c => c.status === 'active');

  for (const challenge of activeChallenges) {
    const pot = challenge.amount * 2;
    let winnerId = null;

    if (challenge.creatorChoice === winner) {
      winnerId = challenge.creatorId;
    } else {
      winnerId = challenge.opponentId;
    }

    await api.patch(`/challenges/${challenge.id}`, {
      status: 'finished',
      winnerId,
      resolvedAt: new Date().toISOString()
    });

    const winnerRes = await api.get(`/users/${winnerId}`);
    const winnerData = winnerRes.data;
    await api.patch(`/users/${winnerId}`, {
      balance: winnerData.balance + pot,
      totalWins: (winnerData.totalWins || 0) + 1,
      totalProfit: (winnerData.totalProfit || 0) + challenge.amount
    });

    await api.post('/transactions', {
      userId: winnerId,
      type: 'challenge_win',
      amount: pot,
      description: `Clutch Challenge vencido: ${challenge.teamA} vs ${challenge.teamB}`,
      createdAt: new Date().toISOString()
    });

    const loserId = winnerId === challenge.creatorId ? challenge.opponentId : challenge.creatorId;
    const loserRes = await api.get(`/users/${loserId}`);
    const loserData = loserRes.data;
    await api.patch(`/users/${loserId}`, {
      totalLosses: (loserData.totalLosses || 0) + 1,
      totalProfit: (loserData.totalProfit || 0) - challenge.amount
    });
  }

  const pendingChallenges = eventChallenges.filter(c => c.status === 'pending');
  for (const challenge of pendingChallenges) {
    await api.patch(`/challenges/${challenge.id}`, { status: 'cancelled' });

    const creatorRes = await api.get(`/users/${challenge.creatorId}`);
    await api.patch(`/users/${challenge.creatorId}`, {
      balance: creatorRes.data.balance + challenge.amount
    });

    await api.post('/transactions', {
      userId: challenge.creatorId,
      type: 'challenge_refund',
      amount: challenge.amount,
      description: `Reembolso: evento finalizado (${challenge.teamA} vs ${challenge.teamB})`,
      createdAt: new Date().toISOString()
    });
  }

  return { success: true, processedBets: eventBets.length, processedChallenges: activeChallenges.length + pendingChallenges.length };
}
