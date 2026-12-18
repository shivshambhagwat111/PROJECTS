import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInvites } from '../context/InviteContext';
import { notifyError } from '../lib/notify';
import { Button, Avatar } from './ui';

export const arenaPath = (battleType) => (battleType === 'team' ? '/team-battle-arena' : '/battle-arena');

/** Pending battle invites with Accept / Decline. */
const InviteList = () => {
  const { incoming, accept, decline } = useInvites();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(null);

  const onAccept = async (invite) => {
    setBusy(invite.id);
    const { battle, error } = await accept(invite);
    setBusy(null);
    if (error) notifyError(`Could not accept: ${error}`);
    else navigate(`${arenaPath(battle.battle_type)}?battle=${battle.id}`);
  };

  if (!incoming.length) return <p className="text-sm text-gray-400">No pending invites.</p>;

  return (
    <ul className="space-y-3">
      {incoming.map((invite) => (
        <li key={invite.id} className="flex items-center gap-3 flex-wrap bg-black/30 p-3 rounded-lg">
          <Avatar name={invite.senderName} />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-white truncate">{invite.senderName}</p>
            <p className="text-xs text-gray-400">{invite.battle_type === 'team' ? 'Team' : 'Solo'} battle invite</p>
          </div>
          <Button variant="success" className="text-sm py-1.5 px-3" disabled={busy === invite.id} onClick={() => onAccept(invite)}>Accept</Button>
          <Button variant="danger" className="text-sm py-1.5 px-3" disabled={busy === invite.id} onClick={() => decline(invite)}>Decline</Button>
        </li>
      ))}
    </ul>
  );
};

export default InviteList;
