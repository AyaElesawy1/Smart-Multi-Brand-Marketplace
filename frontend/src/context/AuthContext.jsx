import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from 'react';
import api from '../api/client';
const AuthContext = createContext(null);
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('mixora_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;}
    try {
      const { data } = await api.get('/auth/me');
      if (data.success) {
        setUser(data.user);} 
      else {
        localStorage.removeItem('mixora_token');
        setUser(null);}} 
    catch {
      localStorage.removeItem('mixora_token');
      setUser(null);} 
    finally {
      setLoading(false);}
  }, []);
  useEffect(() => {
    loadUser();
    const handleUnauthorized = () => {
      setUser(null);};
    window.addEventListener('mixora:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('mixora:unauthorized', handleUnauthorized);};
  }, [loadUser]);
  const saveAuthentication = async (data) => {
    if (data?.success && data?.token) {
      localStorage.setItem('mixora_token', data.token);
      setUser(data.user || null);
      await loadUser();}
    return data;};
  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', {
      email,
      password});
    return saveAuthentication(data);};

  const register = async ({ name, email, password, phone }) => {
    const { data } = await api.post('/auth/register', {
      name,
      email,
      password,
      phone});
    return data;};

  const verifyRegistrationOTP = async (email, otp) => {
    const { data } = await api.post('/auth/verify-otp', {email, otp});
    return saveAuthentication(data);};

  const resendRegistrationOTP = async (email) => {
    const { data } = await api.post('/auth/resend-otp', {
      email});
    return data;};

  const googleLogin = async (credential) => {
    const { data } = await api.post('/auth/google', {credential});
    return saveAuthentication(data);};

  const logout = () => {
    localStorage.removeItem('mixora_token');
    setUser(null);};

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isBrandAdmin: user?.role === 'brandAdmin',
        isCustomer: user?.role === 'customer',
        login,
        register,
        verifyRegistrationOTP,
        resendRegistrationOTP,
        googleLogin,
        logout,
        refreshUser: loadUser}}>
      {children}
    </AuthContext.Provider>);
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');}
  return ctx;
};