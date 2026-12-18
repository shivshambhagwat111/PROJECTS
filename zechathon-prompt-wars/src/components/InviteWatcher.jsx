// Lives inside the router: announces new invites and takes the sender into the arena once accepted.
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInvites } from '../context/InviteContext';
import { notifyInfo } from '../lib/notify';
import { getPrefs, beep, read, write, KEYS } from '../lib/storage';
import { EVENTS, eventWindow } from '../lib/events';
import { arenaPath } from './InviteList';

const InviteWatcher = () => {
  const { incoming, outgoing } = useInvites();
  const navigate = useNavigate();
  const announced = useRef(new Set());

  useEffect(() => {
    incoming.forEach((invite) => {
      if (announced.current.has(invite.id)) return;
      announced.current.add(invite.id);
      if (getPrefs().inviteAlerts) {
        notifyInfo(`${invite.senderName} invited you to a battle. Open Notifications to reply.`);
        beep(880);
      }
    });
  }, [incoming]);

  useEffect(() => {
    const waiting = JSON.parse(sessionStorage.getItem('zpw-waiting') || '[]');
    outgoing
      .filter((invite) => waiting.includes(invite.id) && invite.status !== 'pending')
      .forEach((invite) => {
        sessionStorage.setItem('zpw-waiting', JSON.stringify(waiting.filter((id) => id !== invite.id)));
        if (invite.status === 'accepted' && invite.battle_id) {
          notifyInfo('Invite accepted. Entering the arena.');
          navigate(`${arenaPath(invite.battle_type)}?battle=${invite.battle_id}`);
        } else if (invite.status === 'declined') {
          notifyInfo('Your battle invite was declined.');
        }
      });
  }, [outgoing, navigate]);

  // Event reminders fire while the app is open.
  useEffect(() => {
    const check = () => {
      const saved = read(KEYS.events, {});
      EVENTS.forEach((event) => {
        const { start, live } = eventWindow(event);
        if (saved[event.id] && live && saved[event.id].notified !== start) {
          notifyInfo(`${event.title} is live now.`);
          write(KEYS.events, { ...read(KEYS.events, {}), [event.id]: { ...saved[event.id], notified: start } });
        }
      });
    };
    check();
    const id = setInterval(check, 30000);
    return () => clearInterval(id);
  }, []);

  return null;
};

export default InviteWatcher;
