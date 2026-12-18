import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FiAward, FiBarChart2, FiRepeat, FiHome, FiShare2, FiMessageSquare } from 'react-icons/fi';
import { getHistory, getMatch, copyText } from '../lib/storage';
import { notifySuccess } from '../lib/notify';
import { Page, Card, Button } from '../components/ui';

const TeamVictoryPage = () => {
  const navigate = useNavigate();
  const id = useSearchParams()[0].get('match');
  const match = id ? getMatch(id) : getHistory().find((m) => m.mode === 'team');

  if (!match) {
    return (
      <Page title="Team Result"><Card className="text-center"><p className="mb-4">No team match finished yet.</p><Button onClick={() => navigate('/team-battle-setup')}>Start one</Button></Card></Page>
    );
  }

  const winner = match.result === 'draw' ? null : match.result === 'win' ? match.leftName : match.rightName;
  const best = match.rounds.flatMap((r) => [r.left, r.right]).reduce((top, t) => (t.total > top.total ? t : top));
  const share = async () => {
    const text = `Zecathon Prompt Wars: ${match.leftName} ${match.leftPoints} - ${match.rightPoints} ${match.rightName}. ${winner ? `${winner} won.` : 'A draw.'}`;
    if (await copyText(text)) notifySuccess('Result copied.');
  };

  return (
    <Page title={winner ? `${winner} win!` : "It's a draw"} subtitle={`${match.rounds.length} round match`}>
      <Card className="text-center mb-6">
        <FiAward className="mx-auto text-yellow-400 text-6xl mb-3" />
        <p className="text-3xl font-orbitron font-bold">{match.leftPoints} <span className="text-gray-500">–</span> {match.rightPoints}</p>
        <p className="text-gray-400 mt-1">{match.leftName} vs {match.rightName}</p>
        <p className="mt-4 text-sm">Best prompt: <b>{best.player}</b> with {best.total}/100</p>
      </Card>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="violet" onClick={() => navigate(`/battle-analytics?match=${match.id}`)}><FiBarChart2 /> Analytics</Button>
        <Button variant="success" onClick={() => navigate('/team-battle-arena')}><FiRepeat /> Rematch</Button>
        <Button variant="ghost" onClick={share}><FiShare2 /> Share result</Button>
        <Button variant="ghost" onClick={() => navigate('/team-command-center')}><FiMessageSquare /> Team notes</Button>
        <Button variant="danger" onClick={() => navigate('/home')}><FiHome /> Exit</Button>
      </div>
    </Page>
  );
};

export default TeamVictoryPage;
