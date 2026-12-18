// Player progress derived from real match history.
import { read, KEYS } from './storage';

export function playerStats(history) {
  const decided = history.filter((m) => ['win', 'lose', 'draw'].includes(m.result) && m.mode !== 'local');
  const wins = decided.filter((m) => m.result === 'win').length;
  const xp = history.reduce((sum, m) => sum + 50 + Math.round(m.leftScore || 0) + (m.result === 'win' ? 50 : 0), 0);
  let streak = 0;
  let bestStreak = 0;
  [...decided].reverse().forEach((m) => {
    streak = m.result === 'win' ? streak + 1 : 0;
    bestStreak = Math.max(bestStreak, streak);
  });
  return {
    battles: history.length,
    decided: decided.length,
    wins,
    losses: decided.filter((m) => m.result === 'lose').length,
    winRate: decided.length ? Math.round((wins / decided.length) * 100) : 0,
    xp,
    level: Math.floor(xp / 500) + 1,
    bestScore: history.reduce((best, m) => Math.max(best, m.mode === 'local' ? 0 : m.leftScore || 0), 0),
    bestStreak,
  };
}

export function achievements(history) {
  const s = playerStats(history);
  const count = (mode) => history.filter((m) => m.mode === mode).length;
  const quizzes = Object.keys(read(KEYS.quizzes, {})).length;
  return [
    ['First Blood', 'Finish your first battle', s.battles, 1],
    ['First Victory', 'Win a battle', s.wins, 1],
    ['Regular', 'Finish 5 battles', s.battles, 5],
    ['Veteran', 'Finish 50 battles', s.battles, 50],
    ['Sharp Prompter', 'Score 80 or more', s.bestScore, 80],
    ['Near Perfect', 'Score 90 or more', s.bestScore, 90],
    ['Hat Trick', 'Win 3 in a row', s.bestStreak, 3],
    ['Team Player', 'Finish a team match', count('team'), 1],
    ['Friendly Rivalry', 'Finish a battle against a friend', count('duel'), 1],
    ['Arena Scientist', 'Run a model-vs-model battle', count('local'), 1],
    ['Scholar', 'Complete a quiz', quizzes, 1],
  ].map(([name, description, value, goal]) => ({ name, description, value: Math.min(value, goal), goal, unlocked: value >= goal }));
}
