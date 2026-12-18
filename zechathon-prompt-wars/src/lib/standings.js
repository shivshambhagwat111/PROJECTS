import supabase from '../supabaseClient';
import { buildLeaderboard } from './leaderboard';

/** Ranked players with display names, from the real `vsai` results. */
export async function fetchStandings() {
  const [battles, profiles] = await Promise.all([
    supabase.from('vsai').select('email, score_a, score_b, win_lose').limit(1000),
    supabase.from('zpw_profiles').select('email, username, first_name'),
  ]);
  if (battles.error) throw new Error(battles.error.message);
  const names = Object.fromEntries((profiles.data || []).filter((p) => p.email).map((p) => [p.email.trim().toLowerCase(), p.username || p.first_name]));
  return {
    players: buildLeaderboard(battles.data).map((p) => ({ ...p, name: names[p.email] || `Player ${p.rank}` })),
    totalBattles: battles.data.length,
    totalPlayers: profiles.data?.length || 0,
  };
}
