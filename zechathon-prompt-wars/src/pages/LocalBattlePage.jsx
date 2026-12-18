import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiRefreshCw } from 'react-icons/fi';
import { getModel } from '../lib/models';
import { generateResponse, scoreResponse, totalScore } from '../lib/modelClient';
import { outcome, recordMatch } from '../lib/battle';
import { beep } from '../lib/storage';
import { Page, Card, Button, KeyNotice } from '../components/ui';
import TurnCard from '../components/TurnCard';

const SCENARIO_STYLE = {
  'Speed Test': 'Answer as briefly and directly as possible.',
  Strategy: 'Answer with a clear, step-by-step strategy.',
  Creativity: 'Answer creatively and originally.',
};

const readSaved = () => {
  try {
    return JSON.parse(sessionStorage.getItem('battleData'));
  } catch {
    return null;
  }
};

const LocalBattlePage = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [data] = useState(() => state?.battleData || readSaved());
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const started = useRef(false);

  const run = async () => {
    setRunning(true);
    setError('');
    setResult(null);
    setSeconds(0);
    try {
      const system = `${SCENARIO_STYLE[data.scenario] || ''} ${data.noJokesMode ? 'Do not include any jokes or humour.' : ''}`.trim();
      const turn = async (modelId) => {
        const { text, modelUsed } = await generateResponse(data.prompt, modelId, { system, maxTokens: data.tokenLimit });
        const scores = await scoreResponse(data.prompt, text);
        return { prompt: data.prompt, response: text, modelUsed, scores, total: totalScore(scores), judged: scores.judged };
      };
      const [left, right] = await Promise.all([turn(data.modelA), turn(data.modelB)]);
      const verdict = outcome(left, right);
      const nameA = `${getModel(data.modelA).name} (A)`;
      const nameB = `${getModel(data.modelB).name} (B)`;
      setResult({ left, right, verdict, nameA, nameB });
      beep(660, 0.25);
      if (verdict !== 'unjudged') {
        const { record } = await recordMatch({
          mode: 'local', title: `${nameA} vs ${nameB}`, challenge: data.prompt, leftName: nameA, rightName: nameB,
          leftScore: left.total, rightScore: right.total, result: verdict, rounds: [{ left, right }],
        });
        setResult((r) => r && { ...r, matchId: record.id });
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    if (data && !started.current) {
      started.current = true;
      run();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  if (!data) {
    return <Page title="Local Battle"><Card className="text-center"><p className="mb-4">No battle set up yet.</p><Button onClick={() => navigate('/battle-mode')}>Choose models</Button></Card></Page>;
  }

  return (
    <Page wide title="Local Battle" subtitle={`${data.scenario}${data.noJokesMode ? ' · No jokes' : ''} · ${data.tokenLimit} token limit`}>
      <KeyNotice />
      <Card title="Prompt" className="mb-6"><p className="whitespace-pre-wrap">{data.prompt}</p></Card>
      {running && <p className="text-center text-brand-cyan animate-pulse mb-6">Both models are answering and being judged... {seconds}s</p>}
      {error && <p className="text-center text-red-400 mb-6">{error}</p>}
      {result && (
        <>
          <p className="text-center text-3xl font-bold font-orbitron mb-6">
            {{ win: `${result.nameA} wins`, lose: `${result.nameB} wins`, draw: "It's a draw", unjudged: 'This round could not be scored' }[result.verdict]}
          </p>
          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            <TurnCard name={result.nameA} turn={result.left} winner={result.verdict === 'win'} />
            <TurnCard name={result.nameB} turn={result.right} winner={result.verdict === 'lose'} />
          </div>
        </>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        <Button disabled={running} onClick={run}><FiRefreshCw /> Run again</Button>
        {result?.matchId && <Button variant="violet" onClick={() => navigate(`/battle-analytics?match=${result.matchId}`)}>Analytics</Button>}
        <Button variant="ghost" onClick={() => navigate('/battle-mode')}>New battle</Button>
      </div>
    </Page>
  );
};

export default LocalBattlePage;
