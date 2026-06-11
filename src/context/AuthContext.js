import { createContext, useEffect, useState } from 'react';
import { getToken, setToken, removeToken } from '../storage/tokenStorage';
import { API } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userToken, setUserToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadToken = async () => {
      const token = await getToken();

      if (token) {
        setUserToken(token);
      }

      setLoading(false);
    };

    loadToken();
  }, []);

  const login = async (email, password) => {
    const res = await API.post('/auth/login', {
      email,
      password,
    });

    const token = res.data.token;

    await setToken(token);
    setUserToken(token);
  };

  const setAuthToken = async token => {
    await setToken(token);
    setUserToken(token);
  };

  const register = async (name, email, password) => {
    const res = await API.post('/auth/register', {
      name,
      email,
      password,
    });

    const token = res.data.token;

    await setToken(token);
    setUserToken(token);
  };

  // 🚪 LOGOUT FUNCTION
  const logout = async () => {
    await removeToken();
    setUserToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        userToken,
        loading,
        login,
        setAuthToken,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
