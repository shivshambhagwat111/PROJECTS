// Everything the app keeps in this browser (no extra database tables needed).
export const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
};

export const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the app still works, it just won't remember */
  }
};

export const KEYS = {
  prefs: 'zpw-preferences',
  history: 'zpw-history',
  presets: 'zpw-presets',
  events: 'zpw-events',
  quizzes: 'zpw-quizzes',
  lessons: 'zpw-lessons',
  tutorials: 'zpw-tutorials',
  team: 'zpw-team',
  chat: 'zpw-team-notes',
};

export const DEFAULT_PREFS = { inviteAlerts: true, sound: true };
export const getPrefs = () => ({ ...DEFAULT_PREFS, ...read(KEYS.prefs, {}) });

export const getHistory = () => read(KEYS.history, []);
export const getMatch = (id) => {
  const history = getHistory();
  return id ? history.find((m) => m.id === id) : history[0];
};
export const saveMatch = (match) => {
  write(KEYS.history, [match, ...getHistory().filter((m) => m.id !== match.id)].slice(0, 100));
};

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Short tone through WebAudio, honouring the Sound preference. */
export const beep = (frequency = 660, duration = 0.12) => {
  if (!getPrefs().sound) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequency;
    gain.gain.value = 0.05;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    osc.onended = () => ctx.close();
  } catch {
    /* audio not available */
  }
};

export const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    window.prompt('Copy this:', text);
    return false;
  }
};

export const encodeSetup = (setup) => btoa(encodeURIComponent(JSON.stringify(setup)));
export const decodeSetup = (value) => {
  try {
    return value ? JSON.parse(decodeURIComponent(atob(value))) : null;
  } catch {
    return null;
  }
};
