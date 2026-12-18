import { useEffect, useState } from 'react';
import supabase from '../supabaseClient';

export default function useCurrentUser() {
  const [state, setState] = useState({ user: null, loading: true });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setState({ user: session?.user ?? null, loading: false }));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setState({ user: session?.user ?? null, loading: false }));
    return () => data.subscription.unsubscribe();
  }, []);

  return { ...state, email: state.user?.email ?? null };
}
