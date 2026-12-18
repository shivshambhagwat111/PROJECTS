import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiSave, FiLogOut } from 'react-icons/fi';
import supabase from '../supabaseClient';
import { notifySuccess } from '../lib/notify';
import { toast } from 'react-toastify';
import { getApiKey, KEY_STORAGE, generateResponse } from '../lib/modelClient';
import { getPrefs, getHistory, KEYS } from '../lib/storage';
import { playerStats } from '../lib/stats';

const Toggle = ({ label, description, checked, onChange }) => (
  <div className="flex items-center justify-between py-3">
    <div>
      <p className="font-semibold">{label}</p>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-6 rounded-full p-1 transition-colors ${checked ? 'bg-cyan-500' : 'bg-gray-600'}`}
      aria-pressed={checked}
    >
      <span className={`block w-4 h-4 bg-white rounded-full transition-transform ${checked ? 'translate-x-6' : ''}`} />
    </button>
  </div>
);

const inputCls = 'w-full mt-1 p-3 bg-gray-900/50 rounded-lg border border-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white';

const ProfileStats = () => {
  const stats = playerStats(getHistory());
  return (
    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-6 text-center">
      {[['Level', stats.level], ['Battles', stats.battles], ['Wins', stats.wins], ['Win rate', `${stats.winRate}%`], ['Best score', stats.bestScore]].map(([label, value]) => (
        <div key={label} className="bg-black/30 border border-gray-700 rounded-xl p-3">
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-xs text-gray-400">{label}</p>
        </div>
      ))}
    </div>
  );
};

const AiKeys = () => {
  const [keys, setKeys] = useState(() => ({ openrouter: localStorage.getItem(KEY_STORAGE.openrouter) || '', cohere: localStorage.getItem(KEY_STORAGE.cohere) || '' }));
  const [testing, setTesting] = useState(false);

  const save = () => Object.entries(KEY_STORAGE).forEach(([provider, name]) => {
    if (keys[provider].trim()) localStorage.setItem(name, keys[provider].trim());
    else localStorage.removeItem(name);
  });

  const submit = async (e) => {
    e.preventDefault();
    save();
    if (!getApiKey()) return toast.info('Saved. Add an OpenRouter key to run battles.');
    setTesting(true);
    try {
      const { modelUsed } = await generateResponse('Reply with the single word: ready', 'auto', { maxTokens: 500 });
      toast.success(`OpenRouter key works (answered by ${modelUsed}).`);
    } catch (error) {
      toast.error(`Key saved, but the test failed: ${error.message}`);
    }
    return setTesting(false);
  };

  return (
    <form onSubmit={submit} className="bg-black/30 border border-gray-700 rounded-xl p-6 mb-6 space-y-4">
      <h2 className="text-xl font-bold">AI keys</h2>
      <p className="text-sm text-gray-400">
        Battles need a free key from <a className="text-cyan-400 underline" href="https://openrouter.ai/keys" target="_blank" rel="noreferrer">openrouter.ai/keys</a>. It is stored only in this browser.
        {getApiKey() ? ' A key is currently set.' : ' No key is set yet.'}
      </p>
      <div>
        <label className="text-sm text-gray-400" htmlFor="or-key">OpenRouter API key</label>
        <input id="or-key" type="password" autoComplete="off" placeholder="sk-or-..." value={keys.openrouter} onChange={(e) => setKeys({ ...keys, openrouter: e.target.value })} className={inputCls} />
      </div>
      <div>
        <label className="text-sm text-gray-400" htmlFor="co-key">Cohere API key (optional, only for the Cohere model)</label>
        <input id="co-key" type="password" autoComplete="off" value={keys.cohere} onChange={(e) => setKeys({ ...keys, cohere: e.target.value })} className={inputCls} />
      </div>
      <button disabled={testing} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-2 px-6 rounded-full disabled:opacity-60">
        <FiSave /> {testing ? 'Testing...' : 'Save and test'}
      </button>
    </form>
  );
};

const SettingsPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ username: '', first_name: '', last_name: '' });
  const [prefs, setPrefs] = useState(getPrefs);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setLoading(false);
        return;
      }
      setUser(session.user);
      const { data } = await supabase
        .from('zpw_profiles')
        .select('username, first_name, last_name')
        .eq('id', session.user.id)
        .maybeSingle();
      if (data) setForm({ username: data.username || '', first_name: data.first_name || '', last_name: data.last_name || '' });
      setLoading(false);
    })();
  }, []);

  const updatePref = (key, value) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    try { localStorage.setItem(KEYS.prefs, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from('zpw_profiles')
      .upsert({ id: user.id, email: user.email, ...form });
    setSaving(false);
    if (error) toast.error(`Could not save profile: ${error.message}`);
    else notifySuccess('Profile saved');
  };

  const logout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#0a0f1f] text-gray-200 font-sans p-4 sm:p-8">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate('/home')} className="flex items-center gap-2 text-cyan-400 hover:text-cyan-200 mb-6">
          <FiArrowLeft /> Back to Home
        </button>
        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-400 to-cyan-300 mb-8">Profile & Settings</h1>

        <ProfileStats />

        <AiKeys />

        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : !user ? (
          <div className="bg-black/30 border border-gray-700 rounded-xl p-6">
            <p className="mb-4">You need to be logged in to edit your profile.</p>
            <button onClick={() => navigate('/login')} className="bg-cyan-500 text-black font-bold py-2 px-6 rounded-full">Login</button>
          </div>
        ) : (
          <>
            <form onSubmit={saveProfile} className="bg-black/30 border border-gray-700 rounded-xl p-6 mb-6 space-y-4">
              <h2 className="text-xl font-bold">Profile</h2>
              <div>
                <label className="text-sm text-gray-400">Email</label>
                <input value={user.email || ''} disabled className={`${inputCls} opacity-60`} />
              </div>
              <div>
                <label className="text-sm text-gray-400">Username</label>
                <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400">First name</label>
                  <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="text-sm text-gray-400">Last name</label>
                  <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className={inputCls} />
                </div>
              </div>
              <button disabled={saving} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-2 px-6 rounded-full disabled:opacity-60">
                <FiSave /> {saving ? 'Saving...' : 'Save changes'}
              </button>
            </form>

            <div className="bg-black/30 border border-gray-700 rounded-xl p-6 mb-6 divide-y divide-gray-700">
              <h2 className="text-xl font-bold pb-3">Preferences</h2>
              <Toggle label="Battle invite alerts" description="Show a popup when a friend invites you." checked={prefs.inviteAlerts} onChange={(v) => updatePref('inviteAlerts', v)} />
              <Toggle label="Sound effects" description="Play sounds during battles." checked={prefs.sound} onChange={(v) => updatePref('sound', v)} />
            </div>

            <button onClick={logout} className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-full">
              <FiLogOut /> Logout
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;
