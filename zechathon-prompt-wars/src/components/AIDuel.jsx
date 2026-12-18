// One round: you and an AI opponent answer the same challenge; the judge scores both.
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiClock, FiCpu, FiRefreshCw } from 'react-icons/fi';
import { playTurn, playAiTurn, pickChallenge, outcome, recordMatch, promptProblems } from '../lib/battle';
import { getModel } from '../lib/models';
import { getApiKey } from '../lib/modelClient';
import { beep } from '../lib/storage';
import { notifyInfo } from '../lib/notify';
import useCountdown from '../hooks/useCountdown';
import { Page, Card, Button, KeyNotice, ModelBadge, formatDuration } from './ui';
import PromptBox from './PromptBox';
import TurnCard from './TurnCard';

const AIDuel = ({ config, back, title, onNewRound }) => {
  const navigate = useNavigate();
  const model = getModel(config.selectedModel);
  const difficulty = config.difficulty || 'Medium';
  const limit = config.sandbox ? null : config.timeLimit || 600;
  const [challenge] = useState(() => pickChallenge(config.scenarioType));
  const [draft, setDraft] = useState('');
  const [phase, setPhase] = useState('writing'); // writing | judging | done | expired
  const [turns, setTurns] = useState(null);
  const [matchId, setMatchId] = useState(null);
  const [error, setError] = useState('');
  const aiTurn = useRef(null);

  // Start the opponent early so results arrive sooner. Its answer stays hidden until you submit.
  const startAi = () => {
    if (!aiTurn.current) {
      aiTurn.current = playAiTurn({ challenge, modelId: model.id, difficulty });
      aiTurn.current.catch(() => {});
    }
    return aiTurn.current;
  };

  useEffect(() => {
    if (getApiKey(model.provider)) startAi();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (prompt) => {
    setError('');
    setPhase('judging');
    try {
      const [mine, theirs] = await Promise.all([playTurn({ challenge, prompt, modelId: model.id }), startAi()]);
      const result = outcome(mine, theirs);
      setTurns({ mine, theirs, result });
      setPhase('done');
      beep(result === 'win' ? 880 : 440, 0.25);
      if (result === 'unjudged') {
        aiTurn.current = null;
        return;
      }
      if (config.sandbox) return;
      const { record, warning } = await recordMatch({
        mode: 'ai', title: title || 'vs AI', challenge, leftName: 'You', rightName: `AI (${model.name})`,
        leftScore: mine.total, rightScore: theirs.total, result, rounds: [{ left: mine, right: theirs }],
      });
      setMatchId(record.id);
      if (warning) notifyInfo(warning);
    } catch (e) {
      aiTurn.current = null;
      setError(e.message);
      setPhase('writing');
    }
  };

  const left = useCountdown(limit, phase === 'writing', () => {
    if (draft.trim() && !promptProblems(draft, config)) submit(draft.trim());
    else setPhase('expired');
  });

  return (
    <Page wide backdrop={config.layerImage} title={title || 'Battle Arena'} back={back} subtitle={`${difficulty} opponent · ${model.name}${config.sandbox ? ' · Sandbox (not recorded)' : ''}`}>
      <KeyNotice />
      <Card title="Challenge" className="mb-6">
        <p className="text-lg">{challenge}</p>
        {limit && phase === 'writing' && (
          <p className={`mt-3 flex items-center gap-2 font-mono ${left < 30 ? 'text-red-400' : 'text-gray-400'}`}><FiClock /> {formatDuration(left)}</p>
        )}
      </Card>

      {(phase === 'writing' || phase === 'judging') && (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card title="Your prompt">
            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
            <PromptBox value={draft} onChange={setDraft} onSubmit={submit} disabled={phase === 'judging'} wordLimit={config.wordLimit} banned={config.banned} label={phase === 'judging' ? 'Judging...' : 'Submit prompt'} />
          </Card>
          <Card title="Opponent">
            <div className="flex items-center gap-3">
              <ModelBadge model={model} />
              <p className="text-sm text-gray-400 flex items-center gap-2"><FiCpu /> {phase === 'judging' ? 'Generating answers and scoring. Free models can take a minute.' : 'The AI is preparing its prompt. You will see it after you submit.'}</p>
            </div>
          </Card>
        </div>
      )}

      {phase === 'expired' && (
        <Card className="text-center">
          <p className="text-red-400 text-xl font-bold mb-4">Time's up. No valid prompt was submitted.</p>
          <Button onClick={onNewRound}><FiRefreshCw /> Try a new challenge</Button>
        </Card>
      )}

      {phase === 'done' && turns && (
        <>
          <p className="text-center text-3xl font-bold font-orbitron mb-6">
            {{ win: 'You win!', lose: 'The AI wins', draw: "It's a draw", unjudged: 'This round could not be scored' }[turns.result]}
          </p>
          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            <TurnCard name="You" turn={turns.mine} winner={turns.result === 'win'} />
            <TurnCard name={`AI (${model.name})`} turn={turns.theirs} winner={turns.result === 'lose'} />
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {turns.result === 'unjudged' && <Button variant="violet" onClick={() => submit(turns.mine.prompt)}>Score again</Button>}
            {matchId && turns.result !== 'draw' && <Button variant="success" onClick={() => navigate(turns.result === 'win' ? '/victory' : '/defeat', { state: { matchId } })}>Result screen</Button>}
            {matchId && <Button variant="violet" onClick={() => navigate(`/battle-analytics?match=${matchId}`)}>Analytics</Button>}
            <Button onClick={onNewRound}><FiRefreshCw /> New challenge</Button>
            <Button variant="ghost" onClick={() => navigate(back)}>Exit</Button>
          </div>
        </>
      )}
    </Page>
  );
};

export default AIDuel;
