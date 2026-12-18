import { useState } from 'react';
import { useLocation } from 'react-router-dom';

const KEY = 'zpw-arena';

/** Battle settings from the setup page, kept for the tab so a refresh doesn't lose them. */
export default function useArenaConfig() {
  const { state } = useLocation();
  const [config] = useState(() => {
    if (state?.config) {
      sessionStorage.setItem(KEY, JSON.stringify(state.config));
      return state.config;
    }
    try {
      return JSON.parse(sessionStorage.getItem(KEY)) || {};
    } catch {
      return {};
    }
  });
  return config;
}
