import React, { useCallback, useEffect, useState } from 'react';
import supabase from '../supabaseClient';
import { useOnlineStatus } from '../context/OnlineContext';
import { useInvites, displayName } from '../context/InviteContext';
import { notifySuccess, notifyError } from '../lib/notify';
import { Button, Avatar } from './ui';

/** Other registered players, online first. `onInvite` overrides the default solo challenge. */
const UserStatus = ({ onInvite }) => {
  const { onlineUsers, refreshUsers } = useOnlineStatus();
  const { user, sendInvite, outgoing } = useInvites();
  const [people, setPeople] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    refreshUsers();
    const { data, error: loadError } = await supabase.from('zpw_profiles').select('id, email, username, first_name').limit(100);
    if (loadError) setError(loadError.code === 'PGRST205' || loadError.code === '42P01' ? 'run supabase-profiles.sql in your Supabase SQL editor.' : loadError.message);
    else setPeople(data);
  }, [refreshUsers]);

  useEffect(() => {
    load();
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
  }, [load]);

  const challenge = async (person) => {
    if (onInvite) return onInvite(person);
    const { error: sendError } = await sendInvite(person.id, 'solo', { selectedModel: 'gemma-31b', timeLimit: 300 });
    if (sendError) notifyError(sendError);
    else notifySuccess(`Invite sent to ${displayName(person)}.`);
    return undefined;
  };

  if (!user) return <p className="text-sm text-gray-400 text-center">Log in to see who is online and challenge them.</p>;
  if (error) return <p className="text-sm text-red-400">Could not load players: {error}</p>;

  const isOnline = (p) => onlineUsers[p.id]?.status === 'online';
  const others = people.filter((p) => p.id !== user.id).sort((a, b) => isOnline(b) - isOnline(a));
  if (!others.length) return <p className="text-sm text-gray-400 text-center">No other players have signed up yet.</p>;

  return (
    <ul className="space-y-2 max-h-80 overflow-y-auto">
      {others.map((person) => {
        const pending = outgoing.some((i) => i.receiver_id === person.id && i.status === 'pending');
        return (
          <li key={person.id} className="flex items-center gap-3 bg-black/30 p-3 rounded-lg">
            <Avatar name={displayName(person)} />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-white truncate">{displayName(person)}</p>
              <p className={`text-xs ${isOnline(person) ? 'text-green-400' : 'text-gray-500'}`}>{isOnline(person) ? 'Online' : 'Offline'}</p>
            </div>
            <Button variant="violet" className="text-sm py-1.5 px-3" disabled={pending} onClick={() => challenge(person)}>
              {pending ? 'Invited' : 'Challenge'}
            </Button>
          </li>
        );
      })}
    </ul>
  );
};

export default UserStatus;
