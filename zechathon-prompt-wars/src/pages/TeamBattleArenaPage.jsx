import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import TeamMatch from '../components/TeamMatch';
import OnlineDuel from '../components/OnlineDuel';
import useArenaConfig from '../hooks/useArenaConfig';

const TeamBattleArenaPage = () => {
  const battleId = useSearchParams()[0].get('battle');
  const config = useArenaConfig();
  const [match] = useState(0);

  if (battleId) return <OnlineDuel key={battleId} battleId={battleId} />;
  return <TeamMatch key={match} config={config} />;
};

export default TeamBattleArenaPage;
