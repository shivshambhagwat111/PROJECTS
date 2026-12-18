// Head-to-head against a friend. Both read the challenge from the battle row; each client
// generates and scores only its own turn, then stores it on that row.
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiClock } from 'react-icons/fi';
import supabase from '../supabaseClient';
import useCurrentUser from '../hooks/useCurrentUser';
import useCountdown from '../hooks/useCountdown';
import { displayName } from '../context/InviteContext';
import { playTurn, outcome, recordMatch, promptProblems } from '../lib/battle';
import { getHistory, beep } from '../lib/storage';
import { Page, Card, Button, KeyNotice, formatDuration } from './ui';
import PromptBox from './PromptBox';
import TurnCard from './TurnCard';

const parseTurn = (raw) => {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const OnlineDuel = ({ battleId }) => {
  const navigate = useNavigate();
  const { user, loading } = useCurrentUser();
  const [battle, setBattle] = useState(null);
  const [names, setNames] = useState({});
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const { data, error: loadError } = await supabase.from('battles').select('*').eq('id', battleId).maybeSingle();
    if (loadError) setError(loadError.message);
    else if (!data) setError('This battle no longer exists.');
    else setBattle(data);
  }, [battleId]);

  useEffect(() => {
    load();
    const channel = supabase
      .channel(`battle-${battleId}-${Date.now()}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'battles', filter: `id=eq.${battleId}` }, load)
      .subscribe();
    const poll = setInterval(load, 4000);
    return () => {
      clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }, [battleId, load]);

  useEffect(() => {
    if (!battle) return;
    supabase.from('zpw_profiles').select('*').in('id', [battle.player1_id, battle.player2_id])
      .then(({ data }) => setNames(Object.fromEntries((data || []).map((p) => [p.id, displayName(p)]))));
  }, [battle?.player1_id, battle?.player2_id]); // eslint-disable-line react-hooks/exhaustive-deps

  const config = battle?.battle_config || {};
  const slot = battle && user ? (battle.player1_id === user.id ? 1 : battle.player2_id === user.id ? 2 : 0) : 0;
  const mine = slot ? parseTurn(battle[`player${slot}_response`]) : null;
  const theirs = slot ? parseTurn(battle[`player${3 - slot}_response`]) : null;
  const opponentName = (slot && names[slot === 1 ? battle.player2_id : battle.player1_id]) || 'Opponent';
  const result = mine && theirs ? outcome(mine, theirs) : null;

  useEffect(() => {
    if (!result) return;
    if (slot === 1 && battle.status !== 'completed') {
      const winner = result === 'win' ? battle.player1_id : result === 'lose' ? battle.player2_id : null;
      supabase.from('battles').update({ winner, status: 'completed' }).eq('id', battleId).then(() => {});
    }
    const id = `duel-${battleId}-${user.id}`;
    if (!getHistory().some((m) => m.id === id)) {
      beep(result === 'win' ? 880 : 440, 0.25);
      recordMatch({
        id, mode: 'duel', title: `vs ${opponentName}`, challenge: config.challenge, leftName: 'You', rightName: opponentName,
        leftScore: mine.total, rightScore: theirs.total, result, rounds: [{ left: mine, right: theirs }],
      });
    }
  }, [result]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (prompt) => {
    setBusy(true);
    setError('');
    try {
      const turn = await playTurn({ challenge: config.challenge, prompt, modelId: config.selectedModel });
      if (!turn.judged) throw new Error(`Your answer could not be scored (${turn.scores.Explanation}). Submit again.`);
      const { error: saveError } = await supabase
        .from('battles')
        .update({ [`player${slot}_response`]: JSON.stringify(turn), [`player${slot}_score`]: turn.total })
        .eq('id', battleId);
      if (saveError) throw new Error(saveError.message);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const writing = Boolean(slot) && !mine && !busy && !expired;
  const left = useCountdown(slot ? config.timeLimit || 600 : null, writing, () => {
    if (draft.trim() && !promptProblems(draft, config)) submit(draft.trim());
    else setExpired(true);
  });

  let body;
  if (loading || (user && !battle && !error)) body = <p className="text-center text-gray-400">Loading battle...</p>;
  else if (!user) body = <Card className="text-center"><p className="mb-4">Log in to join this battle.</p><Button onClick={() => navigate('/login')}>Login</Button></Card>;
  else if (!slot) body = <p className="text-center text-red-400">{error || 'You are not a player in this battle.'}</p>;
  else {
    body = (
      <>
        <Card title="Challenge" className="mb-6">
          <p className="text-lg">{config.challenge}</p>
          {writing && <p className="mt-3 flex items-center gap-2 font-mono text-gray-400"><FiClock /> {formatDuration(left)}</p>}
        </Card>
        {error && <p className="text-red-400 text-sm mb-3 text-center">{error}</p>}
        {!mine && (
          <Card title="Your prompt">
            {expired && <p className="text-yellow-300 text-sm mb-3">Time is up. Submit now; your opponent is waiting.</p>}
            <PromptBox value={draft} onChange={setDraft} onSubmit={submit} disabled={busy} label={busy ? 'Judging...' : 'Submit prompt'} />
          </Card>
        )}
        {mine && !theirs && <p className="text-center text-brand-cyan mb-6 animate-pulse">Waiting for {opponentName} to submit...</p>}
        {result && (
          <p className="text-center text-3xl font-bold font-orbitron mb-6">
            {{ win: 'You win!', lose: `${opponentName} wins`, draw: "It's a draw", unjudged: 'Not scored' }[result]}
          </p>
        )}
        <div className="grid lg:grid-cols-2 gap-6">
          {mine && <TurnCard name="You" turn={mine} winner={result === 'win'} />}
          {mine && theirs && <TurnCard name={opponentName} turn={theirs} winner={result === 'lose'} />}
        </div>
        {result && (
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <Button variant="violet" onClick={() => navigate(`/battle-analytics?match=duel-${battleId}-${user.id}`)}>Analytics</Button>
            <Button onClick={() => navigate('/battle-mode')}>Back to battles</Button>
          </div>
        )}
      </>
    );
  }

  return (
    <Page wide title="Friend Battle" subtitle={slot ? `You vs ${opponentName}` : undefined}>
      <KeyNotice />
      {body}
    </Page>
  );
};

export default OnlineDuel;
