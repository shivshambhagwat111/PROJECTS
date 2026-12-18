// Team match on one device: each round one member per team writes a prompt (or the AI plays team B).
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiClock } from 'react-icons/fi';
import { playTurn, playAiTurn, pickChallenge, promptProblems, recordMatch, averageTotal } from '../lib/battle';
import { getModel } from '../lib/models';
import { SCORE_KEYS } from '../lib/modelClient';
import { beep } from '../lib/storage';
import useCountdown from '../hooks/useCountdown';
import { getTeamSetup } from '../lib/team';
import { Page, Card, Button, KeyNotice, formatDuration } from './ui';
import PromptBox from './PromptBox';
import TurnCard from './TurnCard';

const forfeit = () => ({
  prompt: '(ran out of time)', response: '', modelUsed: 'none', total: 0, judged: true,
  scores: { ...Object.fromEntries(SCORE_KEYS.map((k) => [k, 0])), Explanation: 'No prompt submitted.' },
});

const TeamMatch = ({ config }) => {
  const navigate = useNavigate();
  const [setup] = useState(() => ({ ...getTeamSetup(), ...config.team }));
  const model = getModel(config.selectedModel);
  const rules = { wordLimit: setup.wordLimit, banned: setup.banned };
  const vsAi = setup.opponent === 'ai';

  const [rounds, setRounds] = useState([]);
  const [challenge, setChallenge] = useState(() => pickChallenge(config.scenarioType));
  const [stage, setStage] = useState('a'); // a | handoff | b | judging | result
  const [draft, setDraft] = useState('');
  const [prompts, setPrompts] = useState({});
  const [current, setCurrent] = useState(null);
  const [error, setError] = useState('');

  const number = rounds.length + 1;
  const member = (team) => team.members[rounds.length % team.members.length];
  const writerA = member(setup.teamA);
  const writerB = vsAi ? 'AI' : member(setup.teamB);
  const nameB = vsAi ? `${setup.teamB.name} (AI)` : setup.teamB.name;

  const judge = async (chosen) => {
    setStage('judging');
    setError('');
    try {
      const play = (prompt) => (prompt === null ? forfeit() : playTurn({ challenge, prompt, modelId: model.id }));
      const [left, right] = await Promise.all([
        play(chosen.a),
        vsAi ? playAiTurn({ challenge, modelId: model.id, difficulty: config.difficulty }) : play(chosen.b),
      ]);
      if (!left.judged || !right.judged) throw new Error(`The judge failed: ${(left.judged ? right : left).scores.Explanation}`);
      setCurrent({ left: { ...left, player: writerA }, right: { ...right, player: writerB } });
      setStage('result');
      beep(660, 0.25);
    } catch (e) {
      setError(e.message);
    }
  };

  const submit = (prompt) => {
    setDraft('');
    if (stage === 'a') {
      const next = { a: prompt };
      setPrompts(next);
      if (vsAi) judge(next);
      else setStage('handoff');
    } else {
      const next = { ...prompts, b: prompt };
      setPrompts(next);
      judge(next);
    }
  };

  const writing = stage === 'a' || stage === 'b';
  const left = useCountdown(setup.timeLimit, writing, () =>
    submit(draft.trim() && !promptProblems(draft, rules) ? draft.trim() : null));

  const nextRound = async () => {
    const all = [...rounds, { ...current, challenge }];
    if (all.length < setup.rounds) {
      setRounds(all);
      setChallenge(pickChallenge(config.scenarioType, challenge));
      setCurrent(null);
      setStage('a');
      return;
    }
    const sum = (side) => all.reduce((s, r) => s + r[side].total, 0);
    const a = sum('left');
    const b = sum('right');
    const { record } = await recordMatch({
      mode: 'team', title: `${setup.teamA.name} vs ${nameB}`, challenge: all[0].challenge, leftName: setup.teamA.name, rightName: nameB,
      leftScore: averageTotal(all.map((r) => r.left)), rightScore: averageTotal(all.map((r) => r.right)),
      leftPoints: a, rightPoints: b, result: a === b ? 'draw' : a > b ? 'win' : 'lose', rounds: all,
    });
    navigate(`/team-stats?match=${record.id}`);
  };

  const points = (side) => rounds.reduce((s, r) => s + r[side].total, 0) + (current?.[side].total || 0);

  return (
    <Page wide title="Team Battle Arena" back="/team-lobby" subtitle={`Round ${number} of ${setup.rounds} · ${model.name}`}>
      <KeyNotice />
      <div className="flex justify-center gap-8 mb-6 font-orbitron text-lg">
        <span className="text-cyan-300">{setup.teamA.name}: {points('left')}</span>
        <span className="text-violet-300">{nameB}: {points('right')}</span>
      </div>
      <Card title="Challenge" className="mb-6">
        <p className="text-lg">{challenge}</p>
        {writing && setup.timeLimit && <p className="mt-3 flex items-center gap-2 font-mono text-gray-400"><FiClock /> {formatDuration(left)}</p>}
      </Card>

      {writing && (
        <Card title={`${stage === 'a' ? writerA : writerB}'s turn (${stage === 'a' ? setup.teamA.name : setup.teamB.name})`}>
          <PromptBox key={`${number}-${stage}`} value={draft} onChange={setDraft} onSubmit={submit} {...rules} />
        </Card>
      )}
      {stage === 'handoff' && (
        <Card className="text-center">
          <p className="mb-4 text-lg">{writerA}'s prompt is hidden. Pass the device to <b>{writerB}</b>.</p>
          <Button onClick={() => setStage('b')}>I'm {writerB}, start my turn</Button>
        </Card>
      )}
      {stage === 'judging' && (
        <Card className="text-center">
          {error ? (
            <>
              <p className="text-red-400 mb-4">{error}</p>
              <Button onClick={() => judge(prompts)}>Retry</Button>
            </>
          ) : <p className="animate-pulse text-brand-cyan">Generating answers and scoring. Free models can take a minute.</p>}
        </Card>
      )}
      {stage === 'result' && current && (
        <>
          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            <TurnCard name={`${writerA} · ${setup.teamA.name}`} turn={current.left} winner={current.left.total > current.right.total} />
            <TurnCard name={`${writerB} · ${nameB}`} turn={current.right} winner={current.right.total > current.left.total} />
          </div>
          <div className="text-center">
            <Button variant="success" onClick={nextRound}>{number < setup.rounds ? 'Next round' : 'Finish match'}</Button>
          </div>
        </>
      )}
    </Page>
  );
};

export default TeamMatch;
