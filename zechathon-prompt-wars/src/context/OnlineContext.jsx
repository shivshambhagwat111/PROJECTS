// Presence: a heartbeat row per logged-in user in `user_presence`; "online" = seen in the last 2 minutes.
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import supabase from '../supabaseClient';
import useCurrentUser from '../hooks/useCurrentUser';

const STALE_MS = 2 * 60 * 1000;

export const OnlineContext = createContext({ onlineUsers: {}, currentUserStatus: 'offline', refreshUsers: () => {} });
export const useOnlineStatus = () => useContext(OnlineContext);

const beat = (id, status) =>
  supabase.from('user_presence').upsert({ id, status, last_seen: new Date().toISOString() });

/** Google sign-ins and email-confirmation signups may have no profile row yet: create it once. */
const ensureProfile = async (user) => {
  const meta = user.user_metadata || {};
  const [first, ...rest] = (meta.full_name || '').split(' ');
  await supabase.from('zpw_profiles').upsert(
    {
      id: user.id,
      email: user.email,
      username: meta.username || user.email?.split('@')[0],
      first_name: meta.first_name || first || '',
      last_name: meta.last_name || rest.join(' '),
    },
    { onConflict: 'id', ignoreDuplicates: true },
  );
};

export const OnlineProvider = ({ children }) => {
  const { user } = useCurrentUser();
  const [onlineUsers, setOnlineUsers] = useState({});

  const refreshUsers = useCallback(async () => {
    const { data, error } = await supabase.from('user_presence').select('*');
    if (error) return;
    setOnlineUsers(
      Object.fromEntries(
        (data || []).map((row) => [
          row.id,
          { status: row.status === 'online' && Date.now() - new Date(row.last_seen) < STALE_MS ? 'online' : 'offline', lastSeen: row.last_seen },
        ]),
      ),
    );
  }, []);

  const userId = user?.id;
  useEffect(() => {
    if (!user) {
      setOnlineUsers({});
      return undefined;
    }
    ensureProfile(user).then(() => beat(user.id, 'online')).then(refreshUsers);
    const heartbeat = setInterval(() => beat(user.id, 'online').then(refreshUsers), 30000);
    const leave = () => beat(user.id, 'offline').then(() => {});
    window.addEventListener('beforeunload', leave);
    return () => {
      clearInterval(heartbeat);
      window.removeEventListener('beforeunload', leave);
    };
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <OnlineContext.Provider value={{ onlineUsers, currentUserStatus: user ? 'online' : 'offline', refreshUsers }}>
      {children}
    </OnlineContext.Provider>
  );
};

export default OnlineProvider;
