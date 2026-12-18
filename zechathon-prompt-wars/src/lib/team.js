import { read, write, KEYS } from './storage';

export const DEFAULT_TEAM = {
  teamA: { name: 'Cyber Warriors', members: ['Vikram', 'Kabir'] },
  teamB: { name: 'Quantum Hunters', members: ['Meera', 'Sameer'] },
  opponent: 'ai',
  rounds: 3,
  timeLimit: 300,
  wordLimit: 200,
  banned: [],
};

export const getTeamSetup = () => ({ ...DEFAULT_TEAM, ...read(KEYS.team, {}) });
export const saveTeamSetup = (setup) => write(KEYS.team, setup);
