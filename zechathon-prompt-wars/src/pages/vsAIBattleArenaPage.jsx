import React, { useState } from 'react';
import AIDuel from '../components/AIDuel';
import useArenaConfig from '../hooks/useArenaConfig';

const VSAIBattleArenaPage = () => {
  const config = useArenaConfig();
  const [round, setRound] = useState(0);
  return <AIDuel key={round} config={config} title="vs AI Arena" back="/vs-ai-battle-setup" onNewRound={() => setRound(round + 1)} />;
};

export default VSAIBattleArenaPage;
