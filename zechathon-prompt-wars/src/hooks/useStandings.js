import { useEffect, useState } from 'react';
import { fetchStandings } from '../lib/standings';

export default function useStandings() {
  const [state, setState] = useState({ players: [], totalBattles: 0, totalPlayers: 0, loading: true, error: '' });
  useEffect(() => {
    fetchStandings()
      .then((data) => setState({ ...data, loading: false, error: '' }))
      .catch((e) => setState((s) => ({ ...s, loading: false, error: e.message })));
  }, []);
  return state;
}
