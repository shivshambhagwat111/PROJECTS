import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AIDuel from '../components/AIDuel';
import OnlineDuel from '../components/OnlineDuel';
import useArenaConfig from '../hooks/useArenaConfig';

const BattleArenaPage = () => {
  const battleId = useSearchParams()[0].get('battle');
  const config = useArenaConfig();
  const [round, setRound] = useState(0);

  if (battleId) return <OnlineDuel key={battleId} battleId={battleId} />;
  return <AIDuel key={round} config={config} title="Solo Battle Arena" back="/solo-battle-setup" onNewRound={() => setRound(round + 1)} />;
};

export default BattleArenaPage;
