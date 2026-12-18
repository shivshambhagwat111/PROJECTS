import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FiArrowRight, FiPlus, FiX } from 'react-icons/fi';
import { MODELS, DEFAULT_MODEL_ID } from '../lib/models';
import { SCENARIO_TYPES } from '../lib/battle';
import { getTeamSetup, saveTeamSetup } from '../lib/team';
import { notifyError } from '../lib/notify';
import { Page, Card, Button, Chips, inputCls } from '../components/ui';
import useArenaConfig from '../hooks/useArenaConfig';

const TagList = ({ items, onChange, placeholder, min = 0, max = 6 }) => {
  const [text, setText] = useState('');
  const add = () => {
    const value = text.trim();
    if (value && !items.includes(value) && items.length < max) onChange([...items, value]);
    setText('');
  };
  return (
    <>
      <div className="flex flex-wrap gap-2 mb-2">
        {items.map((item) => (
          <span key={item} className="inline-flex items-center gap-1 bg-gray-800 text-sm px-3 py-1 rounded-full">
            {item}
            {items.length > min && <button type="button" aria-label={`Remove ${item}`} onClick={() => onChange(items.filter((i) => i !== item))}><FiX /></button>}
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input className={inputCls} value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <Button variant="ghost" onClick={add} aria-label="Add"><FiPlus /></Button>
      </div>
    </>
  );
};

const TeamLobbyPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const stored = useArenaConfig();
  const [config, setConfig] = useState(() => ({ selectedModel: DEFAULT_MODEL_ID, difficulty: 'Medium', scenarioType: null, ...stored }));
  const [team, setTeam] = useState(() => {
    const fromSetup = location.state?.config?.timeLimit;
    return { ...getTeamSetup(), ...(fromSetup ? { timeLimit: fromSetup } : {}) };
  });
  const patch = (changes) => setTeam((t) => ({ ...t, ...changes }));
  const patchTeam = (key, changes) => setTeam((t) => ({ ...t, [key]: { ...t[key], ...changes } }));

  const start = () => {
    const a = team.teamA.name.trim();
    const b = team.teamB.name.trim();
    if (!a || !b || a === b) {
      notifyError('Give the two teams different names.');
      return;
    }
    saveTeamSetup(team);
    navigate('/team-command-center', { state: { config } });
  };

  const teamCard = (key, label) => (
    <Card title={label}>
      <input className={`${inputCls} mb-3`} aria-label={`${label} name`} value={team[key].name} maxLength={30} onChange={(e) => patchTeam(key, { name: e.target.value })} />
      {key === 'teamB' && team.opponent === 'ai'
        ? <p className="text-sm text-gray-400">The AI plays this team.</p>
        : <TagList items={team[key].members} onChange={(members) => patchTeam(key, { members })} placeholder="Add a teammate" min={1} />}
    </Card>
  );

  return (
    <Page wide title="Team Battle Lobby" subtitle="Assemble your squads and set the rules." back="/team-battle-setup">
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {teamCard('teamA', 'Team A')}
        {teamCard('teamB', 'Team B')}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <Card title="Match">
          <div className="space-y-4">
            <div><p className="text-sm text-gray-400 mb-2">Opponent</p><Chips options={[{ value: 'ai', label: 'AI team' }, { value: 'local', label: 'Second team on this device' }]} value={team.opponent} onChange={(opponent) => patch({ opponent })} /></div>
            <div><p className="text-sm text-gray-400 mb-2">Rounds</p><Chips options={[1, 3, 5]} value={team.rounds} onChange={(rounds) => patch({ rounds })} /></div>
            <div><p className="text-sm text-gray-400 mb-2">Time per turn</p><Chips options={[{ value: 180, label: '3 min' }, { value: 300, label: '5 min' }, { value: 600, label: '10 min' }, { value: 900, label: '15 min' }]} value={team.timeLimit} onChange={(timeLimit) => patch({ timeLimit })} /></div>
            <label className="block text-sm text-gray-400">Model
              <select className={`${inputCls} mt-1`} value={config.selectedModel} onChange={(e) => setConfig({ ...config, selectedModel: e.target.value })}>
                {MODELS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
            <div><p className="text-sm text-gray-400 mb-2">Scenario type</p><Chips options={[{ value: null, label: 'Any' }, ...SCENARIO_TYPES.map((t) => ({ value: t, label: t }))]} value={config.scenarioType} onChange={(scenarioType) => setConfig({ ...config, scenarioType })} /></div>
          </div>
        </Card>
        <Card title="Rules">
          <label className="text-sm text-gray-400 flex justify-between">Word limit <span>{team.wordLimit}</span></label>
          <input type="range" min="30" max="500" step="10" className="w-full mb-5" value={team.wordLimit} onChange={(e) => patch({ wordLimit: Number(e.target.value) })} />
          <p className="text-sm text-gray-400 mb-2">Banned words</p>
          <TagList items={team.banned} onChange={(banned) => patch({ banned })} placeholder="e.g. simple" max={10} />
        </Card>
      </div>
      <div className="text-center mt-8">
        <Button variant="success" className="text-lg px-10" onClick={start}><FiArrowRight /> Continue</Button>
      </div>
    </Page>
  );
};

export default TeamLobbyPage;
