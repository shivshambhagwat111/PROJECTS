import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlay, FiSend, FiTrash2 } from 'react-icons/fi';
import { getTeamSetup } from '../lib/team';
import { read, write, KEYS } from '../lib/storage';
import { Page, Card, Button, Avatar, inputCls } from '../components/ui';
import useArenaConfig from '../hooks/useArenaConfig';

/** Shared notes for one team: pick who is speaking, write the plan. */
const TeamColumn = ({ team, isAi }) => {
  const [notes, setNotes] = useState(() => read(KEYS.chat, {})[team.name] || []);
  const [speaker, setSpeaker] = useState(team.members[0]);
  const [text, setText] = useState('');
  const store = (next) => {
    setNotes(next);
    write(KEYS.chat, { ...read(KEYS.chat, {}), [team.name]: next });
  };
  const add = (e) => {
    e.preventDefault();
    if (text.trim()) store([...notes, { from: speaker, text: text.trim() }]);
    setText('');
  };

  return (
    <Card title={team.name}>
      {isAi ? <p className="text-sm text-gray-400">AI team. It writes its prompts during the match.</p> : (
        <>
          <ul className="space-y-2 mb-4">
            {team.members.map((name) => <li key={name} className="flex items-center gap-3 bg-gray-800/50 p-2 rounded-lg"><Avatar name={name} /> {name}</li>)}
          </ul>
          <div className="bg-black/30 rounded-lg p-3 h-40 overflow-y-auto text-sm space-y-1 mb-3">
            {notes.length ? notes.map((n, i) => <p key={i}><b className="text-brand-cyan">{n.from}:</b> {n.text}</p>) : <p className="text-gray-500">No strategy notes yet.</p>}
          </div>
          <form className="flex gap-2" onSubmit={add}>
            <select className="bg-gray-900 border border-gray-700 rounded-lg text-sm px-2" aria-label="Speaker" value={speaker} onChange={(e) => setSpeaker(e.target.value)}>
              {team.members.map((m) => <option key={m}>{m}</option>)}
            </select>
            <input className={inputCls} value={text} onChange={(e) => setText(e.target.value)} placeholder="Strategy note..." />
            <Button type="submit" aria-label="Add note"><FiSend /></Button>
            <Button variant="ghost" aria-label="Clear notes" onClick={() => store([])}><FiTrash2 /></Button>
          </form>
        </>
      )}
    </Card>
  );
};

const TeamCommandCenterPage = () => {
  const navigate = useNavigate();
  const config = useArenaConfig();
  const setup = getTeamSetup();

  return (
    <Page wide title="Team Command Center" subtitle="Plan your approach, then start the match." back="/team-lobby">
      <div className="grid md:grid-cols-2 gap-6">
        <TeamColumn team={setup.teamA} />
        <TeamColumn team={setup.teamB} isAi={setup.opponent === 'ai'} />
      </div>
      <div className="text-center mt-8">
        <Button variant="success" className="text-lg px-10" onClick={() => navigate('/team-battle-arena', { state: { config } })}><FiPlay /> Start match</Button>
      </div>
    </Page>
  );
};

export default TeamCommandCenterPage;
