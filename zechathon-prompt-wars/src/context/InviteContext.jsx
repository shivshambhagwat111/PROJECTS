// Friend invites and the battles they create. Uses Supabase realtime with polling as a backstop.
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import supabase from '../supabaseClient';
import useCurrentUser from '../hooks/useCurrentUser';
import { pickChallenge } from '../lib/battle';

const POLL_MS = 5000;

export const InviteContext = createContext(null);
export const useInvites = () => useContext(InviteContext);

export const displayName = (profile) => profile?.username || profile?.first_name || profile?.email?.split('@')[0] || 'Player';

/** The table allows one row per (sender, receiver, status), so clear the old one first. */
const clearOld = (senderId, receiverId, status) =>
  supabase.from('friend_invites').delete().match({ sender_id: senderId, receiver_id: receiverId, status });

const InviteProvider = ({ children }) => {
  const { user } = useCurrentUser();
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const userId = user?.id;

  const refresh = useCallback(async () => {
    if (!userId) {
      setIncoming([]);
      setOutgoing([]);
      return;
    }
    const [received, sent] = await Promise.all([
      supabase.from('friend_invites').select('*').eq('receiver_id', userId).eq('status', 'pending').order('created_at', { ascending: false }),
      supabase.from('friend_invites').select('*').eq('sender_id', userId).order('created_at', { ascending: false }).limit(10),
    ]);
    if (!received.error) {
      const ids = [...new Set(received.data.map((i) => i.sender_id))];
      const { data: people } = ids.length ? await supabase.from('zpw_profiles').select('*').in('id', ids) : { data: [] };
      setIncoming(received.data.map((i) => ({ ...i, senderName: displayName(people?.find((p) => p.id === i.sender_id)) })));
    }
    if (!sent.error) setOutgoing(sent.data);
  }, [userId]);

  useEffect(() => {
    refresh();
    if (!userId) return undefined;
    const channel = supabase
      .channel(`invites-${userId}-${Date.now()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friend_invites', filter: `receiver_id=eq.${userId}` }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friend_invites', filter: `sender_id=eq.${userId}` }, refresh)
      .subscribe();
    const poll = setInterval(refresh, POLL_MS);
    return () => {
      clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }, [userId, refresh]);

  const sendInvite = useCallback(
    async (receiverId, battleType, config) => {
      if (!userId) return { error: 'Log in to invite a friend.' };
      await clearOld(userId, receiverId, 'pending');
      const { data, error } = await supabase
        .from('friend_invites')
        .insert({ sender_id: userId, receiver_id: receiverId, status: 'pending', battle_type: battleType, battle_config: config })
        .select()
        .single();
      if (error) return { error: error.message };
      sessionStorage.setItem('zpw-waiting', JSON.stringify([...JSON.parse(sessionStorage.getItem('zpw-waiting') || '[]'), data.id]));
      refresh();
      return { invite: data };
    },
    [userId, refresh],
  );

  const accept = useCallback(
    async (invite) => {
      const config = invite.battle_config || {};
      const { data: battle, error } = await supabase
        .from('battles')
        .insert({
          invite_id: invite.id,
          player1_id: invite.sender_id,
          player2_id: invite.receiver_id,
          battle_type: invite.battle_type,
          status: 'active',
          // Both players read the same challenge from here.
          battle_config: { ...config, challenge: pickChallenge(config.scenarioType) },
        })
        .select()
        .single();
      if (error) return { error: error.message };
      await clearOld(invite.sender_id, invite.receiver_id, 'accepted');
      const { error: updateError } = await supabase
        .from('friend_invites')
        .update({ status: 'accepted', battle_id: battle.id, accepted_at: new Date().toISOString() })
        .eq('id', invite.id);
      if (updateError) return { error: updateError.message };
      refresh();
      return { battle };
    },
    [refresh],
  );

  const decline = useCallback(
    async (invite) => {
      await clearOld(invite.sender_id, invite.receiver_id, 'declined');
      const { error } = await supabase.from('friend_invites').update({ status: 'declined' }).eq('id', invite.id);
      refresh();
      return error ? { error: error.message } : {};
    },
    [refresh],
  );

  return (
    <InviteContext.Provider value={{ user, incoming, outgoing, sendInvite, accept, decline, refresh }}>
      {children}
    </InviteContext.Provider>
  );
};

export default InviteProvider;
