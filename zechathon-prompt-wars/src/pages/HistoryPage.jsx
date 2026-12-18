import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarLayout from '../components/AppSidebar';
import supabase from '../supabaseClient';
import useCurrentUser from '../hooks/useCurrentUser';
import { getHistory } from '../lib/storage';
import { playerStats } from '../lib/stats';
import { Card, Button } from '../components/ui';

const RESULT = { win: ['Win', 'text-green-400'], lose: ['Loss', 'text-red-400'], draw: ['Draw', 'text-yellow-400'] };
const MODE = { ai: 'vs AI', duel: 'Friend', team: 'Team', local: 'Model vs model' };

const Row = ({ date, title, mode, score, result, onClick }) => (
  <button type="button" onClick={onClick} disabled={!onClick} className="w-full flex flex-wrap items-center gap-3 p-3 rounded-lg bg-black/30 text-left enabled:hover:bg-gray-700/40">
    <span className="flex-1 min-w-[180px]"><span className="block font-semibold">{title}</span><span className="block text-xs text-gray-500">{new Date(date).toLocaleString()} · {mode}</span></span>
    <span className="font-mono">{score}</span>
    <span className={`w-12 text-right font-bold ${RESULT[result]?.[1] || 'text-gray-400'}`}>{mode === MODE.local ? '' : RESULT[result]?.[0]}</span>
  </button>
);

const HistoryPage = () => {
  const navigate = useNavigate();
  const { email } = useCurrentUser();
  const [history] = useState(getHistory);
  const [cloud, setCloud] = useState([]);
  const [error, setError] = useState('');
  const stats = playerStats(history);

  useEffect(() => {
    if (!email) return;
    supabase.from('vsai').select('*').eq('email', email).order('created_at', { ascending: false }).limit(50)
      .then(({ data, error: loadError }) => (loadError ? setError(loadError.message) : setCloud(data)));
  }, [email]);

  return (
    <SidebarLayout title="Battle History" subtitle="Every battle played on this device, plus your leaderboard results.">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[['Battles', stats.battles], ['Wins', stats.wins], ['Win rate', `${stats.winRate}%`], ['Best score', stats.bestScore]].map(([k, v]) => (
          <Card key={k} className="text-center !p-4"><p className="text-2xl font-bold font-orbitron">{v}</p><p className="text-sm text-gray-400">{k}</p></Card>
        ))}
      </div>
      <Card title="This device" className="mb-6">
        {!history.length && <><p className="text-gray-400 mb-3">No battles yet.</p><Button onClick={() => navigate('/battle-mode')}>Start one</Button></>}
        <div className="space-y-2">
          {history.map((m) => <Row key={m.id} date={m.createdAt} title={m.title} mode={MODE[m.mode]} score={`${m.leftScore} – ${m.rightScore}`} result={m.result} onClick={() => navigate(`/battle-analytics?match=${m.id}`)} />)}
        </div>
      </Card>
      {email && (
        <Card title="Leaderboard record (your account)">
          {error && <p className="text-red-400">{error}</p>}
          {!error && !cloud.length && <p className="text-gray-400">No saved vs-AI results yet.</p>}
          <div className="space-y-2">
            {cloud.map((r) => <Row key={r.id} date={r.created_at} title={r.prompt} mode={MODE.ai} score={`${r.score_a} – ${r.score_b}`} result={r.win_lose} />)}
          </div>
        </Card>
      )}
    </SidebarLayout>
  );
};

export default HistoryPage;
