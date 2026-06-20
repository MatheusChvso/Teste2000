import { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../services/api';

export const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('@AimBet:user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      refreshUser(user.id).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function refreshUser(userId) {
    try {
      const response = await api.get(`/users/${userId}`);
      const freshUser = response.data;
      setUser(freshUser);
      localStorage.setItem('@AimBet:user', JSON.stringify(freshUser));
      return freshUser;
    } catch {
      return null;
    }
  }

  async function login(username, password) {
    try {
      const response = await api.get('/users');
      const users = Array.isArray(response.data) ? response.data : (response.data.data || []);

      const loggedUser = users.find(
        (u) => u.username === username && u.password === password
      );

      if (loggedUser) {
        const today = new Date().toISOString().split('T')[0];
        let bonusAwarded = false;

        if (loggedUser.role === 'user' && loggedUser.lastLoginBonus !== today) {
          const bonusAmount = 50;
          const newBalance = loggedUser.balance + bonusAmount;
          await api.patch(`/users/${loggedUser.id}`, { balance: newBalance, lastLoginBonus: today });
          await api.post('/transactions', {
            userId: loggedUser.id,
            type: 'bonus',
            amount: bonusAmount,
            description: 'Bonus diario de login',
            createdAt: new Date().toISOString()
          });
          loggedUser.balance = newBalance;
          loggedUser.lastLoginBonus = today;
          bonusAwarded = true;
        }

        setUser(loggedUser);
        localStorage.setItem('@AimBet:user', JSON.stringify(loggedUser));
        return { success: true, bonus: bonusAwarded };
      }

      return { success: false };
    } catch (error) {
      console.error('Erro de autenticacao', error);
      return { success: false };
    }
  }

  async function register(username, password) {
    try {
      const response = await api.get('/users');
      const users = Array.isArray(response.data) ? response.data : (response.data.data || []);

      if (users.find(u => u.username === username)) {
        return { success: false, message: 'Nome de usuario ja existe.' };
      }

      const welcomeBonus = 500;
      const newUser = {
        username,
        password,
        role: 'user',
        balance: welcomeBonus,
        createdAt: new Date().toISOString(),
        lastLoginBonus: new Date().toISOString().split('T')[0],
        totalWins: 0,
        totalLosses: 0,
        totalProfit: 0
      };

      const created = await api.post('/users', newUser);

      await api.post('/transactions', {
        userId: created.data.id,
        type: 'bonus',
        amount: welcomeBonus,
        description: 'Bonus de boas-vindas',
        createdAt: new Date().toISOString()
      });

      setUser(created.data);
      localStorage.setItem('@AimBet:user', JSON.stringify(created.data));
      return { success: true };
    } catch (error) {
      console.error('Erro no cadastro', error);
      return { success: false, message: 'Erro ao criar conta.' };
    }
  }

  function logout() {
    setUser(null);
    localStorage.removeItem('@AimBet:user');
  }

  function updateUserBalance(newBalance) {
    const updatedUser = { ...user, balance: newBalance };
    setUser(updatedUser);
    localStorage.setItem('@AimBet:user', JSON.stringify(updatedUser));
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, updateUserBalance, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
