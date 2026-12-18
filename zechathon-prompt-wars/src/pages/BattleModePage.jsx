import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FiUser, FiUsers, FiPlay, FiShare2, FiCopy, FiRefreshCw, FiTrash2, FiPlus } from 'react-icons/fi';
import { FaBrain, FaDice } from 'react-icons/fa';
import { MODELS, getModel } from '../lib/models';
import { CHALLENGES, pickChallenge } from '../lib/battle';
import { read, write, KEYS, getHistory, copyText, encodeSetup, decodeSetup } from '../lib/storage';
import { playerStats } from '../lib/stats';
import { notifySuccess, notifyError } from '../lib/notify';
import { Page, Card, Button, Chips, ModelBadge, KeyNotice, inputCls } from '../components/ui';

const LOCAL_PRESETS = KEYS.presets + '-local';
const SCENARIOS = ['Speed Test', 'Strategy', 'Creativity'];
const BUILT_IN = [
  { name: 'Quick Duel', setup: { models: ['gemma-26b', 'lfm'], scenario: 'Speed Test', tokenLimit: 1024, noJokesMode: false, prompt: 'Explain compound interest to a first-year student in three sentences.' } },
  { name: 'Logic Master', setup: { models: ['nemotron-ultra', 'glm'], scenario: 'Strategy', tokenLimit: 2048, noJokesMode: true, prompt: 'A ₹1,000 bond pays a 7% annual coupon with 3 years left. Price it at a 9% yield and show each step.' } },
];

const ModeCard = ({ icon, title, description, stats, button, onClick }) => (
  <Card className="flex flex-col text-center">
    <div className="text-5xl text-brand-cyan flex justify-center mb-3">{icon}</div>
    <h3 className="text-2xl font-orbitron font-bold">{title}</h3>
    <p className="text-gray-400 text-sm mt-2 mb-4 flex-grow">{description}</p>
    {stats.map(([label, value]) => <div key={label} className="flex justify-between text-sm py-0.5"><span className="text-gray-400">{label}</span><b>{value}</b></div>)}
    <Button className="mt-4" onClick={onClick}>{button}</Button>
  </Card>
);

const BattleModePage = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [setup, setSetup] = useState(() => ({ models: [], scenario: 'Strategy', tokenLimit: 1200, noJokesMode: false, prompt: '', ...decodeSetup(params.get('setup')) }));
  const [presets, setPresets] = useState(() => read(LOCAL_PRESETS, []));
  const patch = (changes) => setSetup((s) => ({ ...s, ...changes }));
  const history = getHistory();
  const statsFor = (modes) => {
    const s = playerStats(history.filter((m) => modes.includes(m.mode)));
    return [['Battles', s.battles], ['Win rate', s.decided ? `${s.winRate}%` : '—'], ['Best score', s.bestScore || '—']];
  };

  const toggle = (id) => {
    if (setup.models.includes(id)) patch({ models: setup.models.filter((m) => m !== id) });
    else if (setup.models.length < 2) patch({ models: [...setup.models, id] });
    else patch({ models: [setup.models[1], id] });
  };

  const start = () => {
    if (!setup.models.length) return notifyError('Select at least one model.');
    if (!setup.prompt.trim()) return notifyError('Enter a battle prompt.');
    const battleData = {
      modelA: setup.models[0], modelB: setup.models[1] || setup.models[0], prompt: setup.prompt.trim(),
      scenario: setup.scenario, tokenLimit: setup.tokenLimit, noJokesMode: setup.noJokesMode,
    };
    sessionStorage.setItem('battleData', JSON.stringify(battleData));
    return navigate('/local-battle', { state: { battleData } });
  };

  const storePresets = (next) => {
    setPresets(next);
    write(LOCAL_PRESETS, next);
  };
  const savePreset = () => {
    const name = window.prompt('Name this preset:', 'My setup')?.trim();
    if (!name) return;
    storePresets([{ name, setup }, ...presets.filter((p) => p.name !== name)]);
    notifySuccess(`Preset "${name}" saved.`);
  };
  const share = async () => {
    if (await copyText(`${window.location.origin}/battle-mode?setup=${encodeURIComponent(encodeSetup(setup))}`)) notifySuccess('Setup link copied.');
  };
  const randomise = () => {
    const shuffled = [...MODELS].filter((m) => !m.provider).sort(() => Math.random() - 0.5);
    patch({ models: [shuffled[0].id, shuffled[1].id], scenario: SCENARIOS[Math.floor(Math.random() * 3)], prompt: pickChallenge(null, setup.prompt) });
  };

  return (
    <Page wide title="Choose Your Battle Mode" subtitle="Select your combat configuration and prepare for AI warfare." back="/home"
      actions={<><Button variant="ghost" onClick={() => navigate('/leaderboard')}>Leaderboard</Button><Button variant="ghost" onClick={() => navigate('/history')}>History</Button></>}>
      <KeyNotice />
      <div className="grid md:grid-cols-3 gap-6 mb-14">
        <ModeCard icon={<FiUser />} title="Solo Battle" description="Test your prompting against an AI, or challenge a friend." stats={statsFor(['ai', 'duel'])} button="Configure Solo Battle" onClick={() => navigate('/solo-battle-setup')} />
        <ModeCard icon={<FiUsers />} title="Team Battle" description="Multi-round matches between two teams." stats={statsFor(['team'])} button="Configure Team Battle" onClick={() => navigate('/team-battle-setup')} />
        <ModeCard icon={<FaBrain />} title="vs AI" description="Go straight at the machine and climb the leaderboard." stats={statsFor(['ai'])} button="Start vs AI Battle" onClick={() => navigate('/vs-ai-battle-setup')} />
      </div>

      <p className="text-purple-400 font-semibold text-center">Play Local Battle</p>
      <h2 className="text-3xl font-bold font-orbitron text-center mb-2">Model vs Model</h2>
      <p className="text-gray-400 text-center mb-8">Pick up to 2 models, give them one prompt, and let the judge decide.</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {MODELS.map((model) => {
          const position = setup.models.indexOf(model.id);
          return (
            <button type="button" key={model.id} onClick={() => toggle(model.id)} className={`relative flex items-center gap-3 p-4 rounded-xl border-2 text-left ${position >= 0 ? 'border-brand-cyan bg-brand-cyan/10' : 'border-gray-800 bg-gray-900/50 hover:border-gray-600'}`}>
              <ModelBadge model={model} />
              <span><span className="block font-bold text-sm">{model.name}</span><span className="block text-xs text-gray-400">{model.recommendedFor}</span></span>
              {position >= 0 && <span className="absolute -top-2 -right-2 bg-brand-cyan text-black text-xs font-bold px-2 py-0.5 rounded-full">{position ? 'B' : 'A'}</span>}
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Scenario">
            <Chips options={SCENARIOS} value={setup.scenario} onChange={(scenario) => patch({ scenario })} />
            <textarea className={`${inputCls} mt-4`} rows={5} placeholder="Write a finance task for both models..." value={setup.prompt} onChange={(e) => patch({ prompt: e.target.value })} />
            <button type="button" className="mt-2 flex items-center gap-2 text-sm text-brand-cyan" onClick={() => patch({ prompt: pickChallenge(null, setup.prompt) })}><FaDice /> Randomize ({CHALLENGES.length} challenges)</button>
          </Card>
          <Card title="Advanced rules">
            <label className="flex justify-between items-center text-sm mb-4">Token limit
              <input type="number" min={256} max={4096} value={setup.tokenLimit} onChange={(e) => patch({ tokenLimit: Number(e.target.value) })} className={`${inputCls} !w-28 text-center`} />
            </label>
            <label className="flex justify-between items-center text-sm">No jokes mode
              <input type="checkbox" className="w-5 h-5" checked={setup.noJokesMode} onChange={(e) => patch({ noJokesMode: e.target.checked })} />
            </label>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Battle preview">
            <p className="text-sm"><span className="text-gray-400">Models: </span>{setup.models.length ? setup.models.map((id) => getModel(id).name).join(' vs ') : 'none selected'}</p>
            <p className="text-sm mb-4"><span className="text-gray-400">Scenario: </span>{setup.scenario}</p>
            <div className="flex flex-col gap-2">
              <Button variant="success" onClick={start}><FiPlay /> Start Battle</Button>
              <Button variant="ghost" onClick={share}><FiShare2 /> Share</Button>
              <Button variant="ghost" disabled={!setup.models.length} onClick={() => patch({ models: [setup.models[0], setup.models[0]] })}><FiCopy /> Mirror match (A vs A)</Button>
              <Button variant="ghost" onClick={randomise}><FiRefreshCw /> Random setup</Button>
            </div>
          </Card>
          <Card title="Presets">
            <div className="space-y-2">
              {[...BUILT_IN, ...presets].map((p, i) => (
                <div key={`${p.name}-${i}`} className="flex gap-2">
                  <button type="button" className="flex-1 text-left p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm" onClick={() => { patch(p.setup); notifySuccess(`Loaded "${p.name}".`); }}>{p.name}</button>
                  {i >= BUILT_IN.length && <button type="button" aria-label={`Delete ${p.name}`} className="p-2 text-gray-400 hover:text-red-400" onClick={() => storePresets(presets.filter((x) => x.name !== p.name))}><FiTrash2 /></button>}
                </div>
              ))}
              <Button variant="ghost" className="w-full" onClick={savePreset}><FiPlus /> Save current setup</Button>
            </div>
          </Card>
        </div>
      </div>
    </Page>
  );
};

export default BattleModePage;
