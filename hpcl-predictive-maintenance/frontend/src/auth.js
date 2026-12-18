import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabaseClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // undefined = still restoring the saved session, null = logged out
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const value = {
    session,
    loading: session === undefined,
    email: session?.user.email ?? '',
    role: session?.user.user_metadata?.role ?? '',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

// Turns network failures into something a person can act on.
export const authErrorMessage = (error) =>
  error.status === 0 || /fetch/i.test(error.message)
    ? 'Cannot reach the login server. Check that Supabase is running.'
    : error.message;
