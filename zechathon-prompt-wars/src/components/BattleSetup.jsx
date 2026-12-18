// Setup screen shared by Solo, Team and vs-AI battles.
import React, { useState } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { FiZap, FiStar, FiShare2, FiSliders, FiTrash2, FiUsers, FiCheck } from 'react-icons/fi';
import { getModel, DEFAULT_MODEL_ID } from '../lib/models';
import { SCENARIO_TYPES } from '../lib/battle';
import { LAYERS } from '../lib/layers';
import { read, write, KEYS, copyText, encodeSetup, decodeSetup } from '../lib/storage';
import { notifySuccess, notifyError } from '../lib/notify';
import { useInvites, displayName } from '../context/InviteContext';
import { Page, Card, Button, Chips, Modal, KeyNotice } from './ui';
import ModelPicker from './ModelPicker';
import UserStatus from './UserStatus';

const BUILT_IN = [
  { name: 'Quick Duel', setup: { selectedModel: 'gemma-26b', difficulty: 'Easy', timeLimit: 180, scenarioType: null } },
  { name: 'Logic Master', setup: { selectedModel: 'nemotron-ultra', difficulty: 'Hard', timeLimit: 900, scenarioType: 'Financial Analysis' } },
];

const DEFAULTS = { selectedModel: DEFAULT_MODEL_ID, difficulty: 'Medium', timeLimit: 600, scenarioType: null, layer: LAYERS[0].name };

const TITLES = {
  solo: ['Solo Battle Setup', 'Face an AI opponent, or challenge a friend.', '/battle-arena'],
  team: ['Team Battle Setup', 'Build two teams on one device, or challenge a friend online.', '/team-battle-arena'],
  vsai: ['vs AI Setup', 'You against the machine. Every scored battle counts on the leaderboard.', '/vs-ai-battle-arena'],
};

const BattleSetup = ({ mode }) => {
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const [params] = useSearchParams();
  const [setup, setSetup] = useState(() => ({ ...DEFAULTS, ...decodeSetup(params.get('setup')), ...state?.preset }));
  const [presets, setPresets] = useState(() => read(KEYS.presets, []));
  const [inviting, setInviting] = useState(false);
  const { sendInvite, user } = useInvites();
  const [title, subtitle, arena] = TITLES[mode];
  const set = (key) => (value) => setSetup((s) => ({ ...s, [key]: value }));
  const model = getModel(setup.selectedModel);
  const layer = LAYERS.find((l) => l.name === setup.layer) || LAYERS[0];

  const config = (extra) => ({ ...setup, layerImage: layer.image, ...extra });

  const start = (extra) => {
    const next = config(extra);
    navigate(mode === 'team' ? '/team-lobby' : arena, { state: { config: next } });
  };

  const invite = async (person) => {
    const { error } = await sendInvite(person.id, mode === 'team' ? 'team' : 'solo', config());
    if (error) {
      notifyError(error);
      return;
    }
    notifySuccess(`Invite sent to ${displayName(person)}. Stay in the app; you'll enter the arena when they accept.`);
    setInviting(false);
  };

  const storePresets = (next) => {
    setPresets(next);
    write(KEYS.presets, next);
  };

  const savePreset = () => {
    const name = window.prompt('Name this preset:', `${model.name} · ${setup.difficulty}`)?.trim();
    if (!name) return;
    storePresets([{ name, setup }, ...presets.filter((p) => p.name !== name)]);
    notifySuccess(`Preset "${name}" saved.`);
  };

  const share = async () => {
    const link = `${window.location.origin}${pathname}?setup=${encodeURIComponent(encodeSetup(setup))}`;
    if (await copyText(link)) notifySuccess('Setup link copied.');
  };

  return (
    <Page wide title={title} subtitle={subtitle}>
      <KeyNotice />
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="AI model">
            <ModelPicker value={model.id} onChange={set('selectedModel')} />
          </Card>
          <Card title="Battle parameters">
            <div className="space-y-5">
              <div><p className="text-sm text-gray-400 mb-2">AI difficulty</p><Chips options={['Easy', 'Medium', 'Hard']} value={setup.difficulty} onChange={set('difficulty')} /></div>
              <div><p className="text-sm text-gray-400 mb-2">Time limit</p><Chips options={[{ value: 180, label: '3 min' }, { value: 300, label: '5 min' }, { value: 600, label: '10 min' }, { value: 900, label: '15 min' }]} value={setup.timeLimit} onChange={set('timeLimit')} /></div>
              <div><p className="text-sm text-gray-400 mb-2">Scenario type</p><Chips options={[{ value: null, label: 'Any' }, ...SCENARIO_TYPES.map((t) => ({ value: t, label: t }))]} value={setup.scenarioType} onChange={set('scenarioType')} /></div>
            </div>
          </Card>
          <Card title="Arena layer">
            <div className="grid sm:grid-cols-3 gap-3">
              {LAYERS.map((l) => (
                <button type="button" key={l.name} onClick={() => set('layer')(l.name)} className={`relative h-32 rounded-lg overflow-hidden border-2 text-left ${layer.name === l.name ? 'border-brand-cyan' : 'border-transparent'}`}>
                  <img src={l.image} alt="" className="w-full h-full object-cover" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent flex flex-col justify-end p-2">
                    <span className="font-bold text-sm">{l.name}</span><span className="text-xs text-gray-300">{l.description}</span>
                  </span>
                  {layer.name === l.name && <FiCheck className="absolute top-2 right-2 bg-brand-cyan text-black rounded-full p-0.5" size={20} />}
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Preview">
            {[['Model', model.name], ['Difficulty', setup.difficulty], ['Time', `${setup.timeLimit / 60} min`], ['Scenario', setup.scenarioType || 'Any'], ['Layer', layer.name]].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm py-1"><span className="text-gray-400">{k}</span><span className="font-semibold">{v}</span></div>
            ))}
            <p className="text-xs text-gray-500 mt-3">Scoring: an AI judge marks prompt clarity, response clarity, usefulness and prompt depth, 25 points each.</p>
            <div className="flex flex-col gap-2 mt-4">
              <Button variant="success" onClick={() => start()}><FiZap /> {mode === 'team' ? 'Set up teams' : 'Start battle'}</Button>
              {mode !== 'vsai' && <Button variant="violet" onClick={() => setInviting(true)}><FiUsers /> Challenge a friend</Button>}
            </div>
          </Card>
          <Card title="Presets">
            <div className="space-y-2">
              {[...BUILT_IN, ...presets].map((p, i) => (
                <div key={`${p.name}-${i}`} className="flex gap-2">
                  <button type="button" onClick={() => { setSetup((s) => ({ ...s, ...p.setup })); notifySuccess(`Loaded "${p.name}".`); }} className="flex-1 text-left p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm">{p.name}</button>
                  {i >= BUILT_IN.length && <button type="button" aria-label={`Delete ${p.name}`} onClick={() => storePresets(presets.filter((x) => x.name !== p.name))} className="p-2 text-gray-400 hover:text-red-400"><FiTrash2 /></button>}
                </div>
              ))}
            </div>
          </Card>
          <Card title="Quick actions">
            <div className="flex flex-col gap-2">
              <Button variant="ghost" onClick={savePreset}><FiStar /> Save current setup</Button>
              <Button variant="ghost" onClick={share}><FiShare2 /> Share setup</Button>
              {mode !== 'team' && <Button variant="ghost" onClick={() => start({ sandbox: true })}><FiSliders /> Sandbox (no timer, not recorded)</Button>}
            </div>
          </Card>
        </div>
      </div>

      {inviting && (
        <Modal title="Challenge a friend" onClose={() => setInviting(false)}>
          {!user && <Button className="mb-3" onClick={() => navigate('/login')}>Login</Button>}
          <UserStatus onInvite={invite} />
        </Modal>
      )}
    </Page>
  );
};

export default BattleSetup;
