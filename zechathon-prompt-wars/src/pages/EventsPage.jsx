import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiRadio, FiClock, FiCheck } from 'react-icons/fi';
import { EVENTS, eventWindow } from '../lib/events';
import { pickChallenge } from '../lib/battle';
import { read, write, KEYS } from '../lib/storage';
import { notifySuccess, notifyInfo } from '../lib/notify';
import useStandings from '../hooks/useStandings';
import SidebarLayout from '../components/AppSidebar';
import { Card, Button, useNow, formatDuration } from '../components/ui';

const EventsPage = () => {
  const navigate = useNavigate();
  const now = useNow();
  const [saved, setSaved] = useState(() => read(KEYS.events, {}));
  const { players, loading, error } = useStandings();

  const toggle = (event) => {
    const next = { ...saved };
    if (next[event.id]) {
      delete next[event.id];
      notifyInfo(`Removed from ${event.title}.`);
    } else {
      next[event.id] = { since: Date.now() };
      notifySuccess(`You're registered for ${event.title}. You'll be reminded if the app is open when it starts.`);
    }
    setSaved(next);
    write(KEYS.events, next);
  };

  const enter = (event) => {
    if (event.action === 'spectate') {
      const battleData = { modelA: 'gemma-31b', modelB: 'glm', prompt: pickChallenge(event.scenarioType), scenario: 'Strategy', tokenLimit: 1200, noJokesMode: false };
      sessionStorage.setItem('battleData', JSON.stringify(battleData));
      navigate('/local-battle', { state: { battleData } });
      return;
    }
    const preset = { scenarioType: event.scenarioType, ...(event.id === 'neon-speedway' ? { timeLimit: 180 } : {}), ...(event.id === 'digital-fortress' ? { difficulty: 'Hard' } : {}) };
    navigate('/vs-ai-battle-setup', { state: { preset } });
  };

  const list = EVENTS.map((event) => ({ ...event, ...eventWindow(event, now) }));
  const section = (title, events) => (
    <section className="mb-10">
      <h2 className="text-2xl font-bold mb-4 text-cyan-300 border-l-4 border-cyan-400 pl-3">{title}</h2>
      {!events.length && <p className="text-gray-400">Nothing here right now.</p>}
      <div className="grid md:grid-cols-2 gap-5">
        {events.map((event) => (
          <Card key={event.id} className="flex flex-col">
            <p className={`flex items-center gap-2 text-sm font-bold ${event.live ? 'text-red-400' : 'text-orange-400'}`}>
              {event.live ? <FiRadio /> : <FiClock />} {event.live ? 'LIVE' : 'UPCOMING'}
            </p>
            <h3 className="text-xl font-bold my-2">{event.title}</h3>
            <p className="text-gray-400 text-sm mb-4 flex-grow">{event.description}</p>
            <p className="text-sm text-gray-400">{event.live ? 'Time remaining' : 'Starts in'}</p>
            <p className="font-mono text-xl text-cyan-300 mb-4">{formatDuration(((event.live ? event.end : event.start) - now) / 1000)}</p>
            {event.live ? (
              <Button variant="violet" onClick={() => enter(event)}>{event.action === 'spectate' ? 'Spectate' : 'Join Battle'}</Button>
            ) : (
              <Button variant={saved[event.id] ? 'success' : 'primary'} onClick={() => toggle(event)}>
                {saved[event.id] ? <><FiCheck /> Registered (click to cancel)</> : 'Register Now'}
              </Button>
            )}
          </Card>
        ))}
      </div>
    </section>
  );

  return (
    <SidebarLayout title="Game Events" subtitle="Live and upcoming prompt competitions.">
      {section('Live Events', list.filter((e) => e.live))}
      {section('Upcoming Events', list.filter((e) => !e.live))}
      <Card title="Current rankings">
        {loading && <p className="text-gray-400">Loading...</p>}
        {error && <p className="text-red-400">{error}</p>}
        {!loading && !error && !players.length && <p className="text-gray-400">No ranked battles yet.</p>}
        {players.slice(0, 3).map((p) => (
          <div key={p.email} className="flex justify-between py-1"><span>#{p.rank} {p.name}</span><span className="text-cyan-300">{p.wins} wins · avg {p.avgScore}</span></div>
        ))}
        <Button variant="ghost" className="mt-4" onClick={() => navigate('/leaderboard')}>View full results</Button>
      </Card>
    </SidebarLayout>
  );
};

export default EventsPage;
