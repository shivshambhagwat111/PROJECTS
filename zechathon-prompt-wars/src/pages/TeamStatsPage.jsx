import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getHistory, getMatch } from '../lib/storage';
import { criteriaAverages } from '../lib/battle';
import { Page, Card, Button } from '../components/ui';

const Table = ({ head, rows }) => (
  <table className="w-full text-sm text-center">
    <thead className="text-gray-400 border-b border-brand-cyan/40"><tr>{head.map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={i} className="border-b border-gray-800">{row.map((cell, j) => <td key={j} className="p-2">{cell}</td>)}</tr>)}</tbody>
  </table>
);

const TeamStatsPage = () => {
  const navigate = useNavigate();
  const id = useSearchParams()[0].get('match');
  const match = id ? getMatch(id) : getHistory().find((m) => m.mode === 'team');

  if (!match) {
    return (
      <Page title="Team Scoreboard"><Card className="text-center"><p className="mb-4">No team match finished yet.</p><Button onClick={() => navigate('/team-battle-setup')}>Start one</Button></Card></Page>
    );
  }

  const a = criteriaAverages(match.rounds.map((r) => r.left));
  const b = criteriaAverages(match.rounds.map((r) => r.right));
  const label = (key) => `Avg ${key.replace(/([a-z])([A-Z])/, '$1 $2').toLowerCase()}`;
  const totals = [
    ['Total points', match.leftPoints, match.rightPoints],
    ['Average score', match.leftScore, match.rightScore],
    ...Object.keys(a).map((k) => [label(k), a[k], b[k]]),
  ];
  const rounds = match.rounds.map((r, i) => [i + 1, `${r.left.player}: ${r.left.total}`, `${r.right.player}: ${r.right.total}`]);

  return (
    <Page wide title="Team Scoreboard" subtitle={match.title}>
      <div className="grid md:grid-cols-2 gap-6">
        <Card title="Scoreboard"><Table head={['Metric', match.leftName, match.rightName]} rows={totals} /></Card>
        <Card title="Round by round"><Table head={['Round', match.leftName, match.rightName]} rows={rounds} /></Card>
      </div>
      <div className="flex flex-wrap justify-center gap-3 mt-8">
        <Button variant="success" onClick={() => navigate(`/team-victory?match=${match.id}`)}>Final result</Button>
        <Button variant="violet" onClick={() => navigate(`/battle-analytics?match=${match.id}`)}>Analytics</Button>
      </div>
    </Page>
  );
};

export default TeamStatsPage;
