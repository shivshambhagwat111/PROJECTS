import React, { useState } from 'react';
import { FiUserPlus } from 'react-icons/fi';
import { useInvites } from '../context/InviteContext';
import InviteList from './InviteList';

const InviteNotifications = () => {
  const { user, incoming } = useInvites();
  const [open, setOpen] = useState(false);
  if (!user) return null;

  return (
    <div className="relative">
      <button type="button" aria-label="Battle invites" onClick={() => setOpen(!open)} className="relative p-2 rounded-full hover:bg-gray-800 transition">
        <FiUserPlus />
        {incoming.length > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1.5">{incoming.length}</span>}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-[#10142c] border border-gray-700 rounded-xl p-4 z-50 shadow-xl">
          <h3 className="font-bold font-orbitron mb-3">Battle Invites</h3>
          <InviteList />
        </div>
      )}
    </div>
  );
};

export default InviteNotifications;
