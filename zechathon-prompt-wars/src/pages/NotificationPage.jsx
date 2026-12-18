import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiAward, FiCalendar, FiActivity } from 'react-icons/fi';
import SidebarLayout from '../components/AppSidebar';
import InviteList from '../components/InviteList';
import { useInvites } from '../context/InviteContext';
import { getHistory, read, KEYS } from '../lib/storage';
import { achievements } from '../lib/stats';
import { EVENTS, eventWindow } from '../lib/events';
import { Card, Button, Chips } from '../components/ui';

const NotificationPage = () => {
  const navigate = useNavigate();
  const { user } = useInvites();
  const [tab, setTab] = useState('All');
  const history = getHistory();
  const saved = read(KEYS.events, {});

  const system = [
    ...EVENTS.filter((e) => saved[e.id]).map((e) => {
      const { start, live } = eventWindow(e);
      return { key: e.id, icon: <FiCalendar />, title: e.title, text: live ? 'Live now' : `Starts ${new Date(start).toLocaleString()}`, to: '/events' };
    }),
    ...achievements(history).filter((a) => a.unlocked).map((a) => ({ key: a.name, icon: <FiAward />, title: `Achievement unlocked: ${a.name}`, text: a.description, to: '/achievements' })),
    ...history.slice(0, 5).map((m) => ({ key: m.id, icon: <FiActivity />, title: m.title, text: `${m.leftScore} – ${m.rightScore} · ${new Date(m.createdAt).toLocaleString()}`, to: `/battle-analytics?match=${m.id}` })),
  ];

  return (
    <SidebarLayout title="Notifications" subtitle="Invites, event reminders and recent activity.">
      <div className="mb-6"><Chips options={['All', 'Invites', 'System']} value={tab} onChange={setTab} /></div>
      {tab !== 'System' && (
        <Card title="Battle invites" className="mb-6">
          {user ? <InviteList /> : <Button onClick={() => navigate('/login')}>Log in to receive invites</Button>}
        </Card>
      )}
      {tab !== 'Invites' && (
        <div className="space-y-3">
          {!system.length && <p className="text-gray-400">Nothing yet. Finish a battle or register for an event.</p>}
          {system.map((n) => (
            <button type="button" key={n.key} onClick={() => navigate(n.to)} className="w-full text-left flex items-start gap-4 p-4 bg-black/20 rounded-lg border border-gray-700/50 hover:bg-gray-700/30">
              <span className="p-3 rounded-full bg-cyan-500/20 text-cyan-300">{n.icon}</span>
              <span><span className="block font-semibold text-white">{n.title}</span><span className="block text-sm text-gray-400">{n.text}</span></span>
            </button>
          ))}
        </div>
      )}
    </SidebarLayout>
  );
};

export default NotificationPage;
