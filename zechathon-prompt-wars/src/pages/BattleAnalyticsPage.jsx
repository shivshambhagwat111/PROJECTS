import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getMatch } from '../lib/storage';
import { criteriaAverages } from '../lib/battle';
import { Page, Card, Button } from '../components/ui';
import TurnCard from '../components/TurnCard';

const tooltip = { backgroundColor: '#0f172a', borderColor: '#4a5568' };

const BattleAnalyticsPage = () => {
  const navigate = useNavigate();
  const match = getMatch(useSearchParams()[0].get('match'));

  if (!match) {
    return (
      <Page title="Battle Analytics"><Card className="text-center"><p className="mb-4">No battle to analyse yet.</p><Button onClick={() => navigate('/battle-mode')}>Start a battle</Button></Card></Page>
    );
  }

  const { leftName, rightName, rounds } = match;
  const left = criteriaAverages(rounds.map((r) => r.left));
  const right = criteriaAverages(rounds.map((r) => r.right));
  const criteria = Object.keys(left).map((k) => ({ name: k.replace(/([a-z])([A-Z])/, '$1 $2'), [leftName]: left[k], [rightName]: right[k] }));
  const perRound = rounds.map((r, i) => ({ name: `Round ${i + 1}`, [leftName]: r.left.total, [rightName]: r.right.total }));

  return (
    <Page wide title="Battle Analytics" subtitle={`${match.title} · ${new Date(match.createdAt).toLocaleString()}`} back="/history">
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card title="Judge criteria (out of 25)">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={criteria}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
              <XAxis dataKey="name" stroke="#a0aec0" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 25]} stroke="#a0aec0" />
              <Tooltip contentStyle={tooltip} />
              <Legend />
              <Bar dataKey={leftName} fill="#22d3ee" />
              <Bar dataKey={rightName} fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Score per round (out of 100)">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={perRound}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
              <XAxis dataKey="name" stroke="#a0aec0" />
              <YAxis domain={[0, 100]} stroke="#a0aec0" />
              <Tooltip contentStyle={tooltip} />
              <Legend />
              <Line dataKey={leftName} stroke="#22d3ee" strokeWidth={2} dot={{ r: 5 }} />
              <Line dataKey={rightName} stroke="#8b5cf6" strokeWidth={2} dot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
      {rounds.map((r, i) => (
        <div key={i} className="mb-6">
          <p className="mb-3 text-gray-300"><b>Round {i + 1}:</b> {r.challenge || match.challenge}</p>
          <div className="grid lg:grid-cols-2 gap-6">
            <TurnCard name={r.left.player ? `${r.left.player} · ${leftName}` : leftName} turn={r.left} />
            <TurnCard name={r.right.player ? `${r.right.player} · ${rightName}` : rightName} turn={r.right} />
          </div>
        </div>
      ))}
    </Page>
  );
};

export default BattleAnalyticsPage;
