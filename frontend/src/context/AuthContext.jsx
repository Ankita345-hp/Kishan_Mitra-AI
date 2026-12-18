import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useLanguage } from './LanguageContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { setLanguage } = useLanguage();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = async () => {
    const token = localStorage.getItem('kisanmitra_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setProfile(data.profile);
      const localLang = localStorage.getItem('kisanmitra_lang');
      if (!localLang && data.profile?.preferred_language) {
        await setLanguage(data.profile.preferred_language, { syncProfile: false });
      }
    } catch {
      localStorage.removeItem('kisanmitra_token');
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('kisanmitra_token', data.token);
    setUser(data.user);
    setProfile(data.profile);
    if (data.profile?.preferred_language) {
      await setLanguage(data.profile.preferred_language, { syncProfile: false });
    }
    return data;
  };

  const signup = async (payload) => {
    const { data } = await api.post('/auth/signup', payload);
    localStorage.setItem('kisanmitra_token', data.token);
    setUser(data.user);
    setProfile(data.profile);
    if (data.profile?.preferred_language) {
      await setLanguage(data.profile.preferred_language, { syncProfile: false });
    }
    return data;
  };

  const demoLogin = async () => {
    const { data } = await api.post('/auth/demo');
    localStorage.setItem('kisanmitra_token', data.token);
    setUser(data.user);
    setProfile(data.profile);
    if (data.profile?.preferred_language) {
      await setLanguage(data.profile.preferred_language, { syncProfile: false });
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('kisanmitra_token');
    setUser(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    const { data } = await api.get('/profile');
    setProfile(data.profile);
    return data.profile;
  };

  return (
    <AuthContext.Provider
      value={{ user, profile, setProfile, loading, login, signup, demoLogin, logout, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
