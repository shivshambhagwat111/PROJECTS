// Recurring events on a fixed schedule (local time), so countdowns survive refreshes.
export const EVENTS = [
  { id: 'quantum-arena', title: 'Quantum Arena', description: 'Open all day: take on the AI in any scenario and climb the leaderboard.', daily: true, hour: 0, hours: 24, action: 'join', scenarioType: null },
  { id: 'code-clash', title: 'Market Clash', description: 'Watch two models tackle a financial analysis problem, judged live.', daily: true, hour: 0, hours: 24, action: 'spectate', scenarioType: 'Financial Analysis' },
  { id: 'neon-speedway', title: 'Neon Speedway', description: 'Saturday speed round: personal finance questions against a short clock.', weekday: 6, hour: 18, hours: 3, action: 'join', scenarioType: 'Personal Finance' },
  { id: 'digital-fortress', title: 'Digital Fortress', description: 'Sunday valuation battles against a Hard opponent.', weekday: 0, hour: 17, hours: 4, action: 'join', scenarioType: 'Valuation' },
];

/** The running window if the event is on now, otherwise the next one. */
export function eventWindow(event, now = Date.now()) {
  const start = new Date(now);
  start.setHours(event.hour, 0, 0, 0);
  if (!event.daily) start.setDate(start.getDate() + ((event.weekday - start.getDay() + 7) % 7));
  const length = event.hours * 3600 * 1000;
  if (start.getTime() + length <= now) start.setDate(start.getDate() + (event.daily ? 1 : 7));
  return { start: start.getTime(), end: start.getTime() + length, live: start.getTime() <= now };
}
