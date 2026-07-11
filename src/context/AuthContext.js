import { createContext, useEffect, useState } from 'react';
import {
  getToken,
  setToken,
  removeToken,
  getUser,
  setUser as saveUser,
  removeUser,
} from '../storage/tokenStorage';
import { API } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userToken, setUserToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load saved auth when app starts
  useEffect(() => {
    const loadAuth = async () => {
      try {
        const token = await getToken();
        const savedUser = await getUser();

        console.log('LOADED TOKEN:', token);
        console.log('LOADED USER:', savedUser);

        if (token) {
          setUserToken(token);
        }

        if (savedUser) {
          setUser(savedUser);
        }
      } catch (error) {
        console.log('LOAD AUTH ERROR:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAuth();
  }, []);

  // LOGIN
  const login = async (email, password) => {
    try {
      const res = await API.post('/auth/login', {
        email,
        password,
      });

      console.log('LOGIN RESPONSE:', res.data);

      const { token, name, email: userEmail, _id } = res.data;

      const userData = {
        id: _id,
        name: name,
        email: userEmail,
      };

      console.log('USER DATA SAVING:', userData);

      await setToken(token);
      await saveUser(userData);

      setUserToken(token);
      setUser(userData);

      return {
        success: true,
      };
    } catch (error) {
      console.log('LOGIN ERROR:', error.response?.data || error.message);

      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    }
  };

  // REGISTER
  const register = async (name, email, password) => {
    try {
      const res = await API.post('/auth/register', {
        name,
        email,
        password,
      });

      console.log('REGISTER RESPONSE:', res.data);

      const { token, name: userName, email: userEmail, _id } = res.data;

      const userData = {
        id: _id,
        name: userName,
        email: userEmail,
      };

      await setToken(token);
      await saveUser(userData);

      setUserToken(token);
      setUser(userData);

      return {
        success: true,
      };
    } catch (error) {
      console.log('REGISTER ERROR:', error.response?.data || error.message);

      return {
        success: false,
        message: error.response?.data?.message || 'Register failed',
      };
    }
  };

  // Update token manually
  const setAuthToken = async token => {
    await setToken(token);
    setUserToken(token);
  };

  // LOGOUT
  const logout = async () => {
    await removeToken();
    await removeUser();

    setUserToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        userToken,
        user,
        loading,
        login,
        register,
        logout,
        setAuthToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
