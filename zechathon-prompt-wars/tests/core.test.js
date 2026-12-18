import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { generateResponse, scoreResponse, totalScore, RateLimitError } from '../src/lib/modelClient';
import { buildLeaderboard } from '../src/lib/leaderboard';
import { CHALLENGES, SCENARIO_TYPES, outcome, promptProblems } from '../src/lib/battle';
import { MODELS } from '../src/lib/models';

const reply = (status, body) => ({ ok: status < 400, status, json: async () => body });
const answer = (content) => reply(200, { model: 'test', choices: [{ message: { content } }] });
const limited = reply(429, { error: { message: 'slow down' } });

beforeEach(() => vi.stubEnv('VITE_OPENROUTER_API_KEY', 'test-key'));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('shared model client', () => {
  it('retries a rate-limited call with backoff, then succeeds', async () => {
    vi.useFakeTimers();
    const fetch = vi.fn().mockResolvedValueOnce(limited).mockResolvedValueOnce(limited).mockResolvedValue(answer('done'));
    vi.stubGlobal('fetch', fetch);
    const pending = generateResponse('hello');
    await vi.advanceTimersByTimeAsync(999);
    expect(fetch).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetch).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(2000);
    await expect(pending).resolves.toMatchObject({ text: 'done' });
  });

  it('reports a rate limit that does not clear', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(limited));
    const check = expect(generateResponse('hello')).rejects.toBeInstanceOf(RateLimitError);
    await vi.advanceTimersByTimeAsync(20000);
    await check;
  });

  it('falls back to the free router when a model is gone', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(reply(404, {})).mockResolvedValue(answer('ok'));
    vi.stubGlobal('fetch', fetch);
    await generateResponse('hello');
    expect(JSON.parse(fetch.mock.calls[1][1].body).model).toBe('openrouter/free');
  });

  it('is the only file that calls a model provider', () => {
    const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
    const callers = files('src').filter((f) => /\.jsx?$/.test(f) && /chat\/completions|api\.cohere/.test(readFileSync(f, 'utf8')));
    expect(callers).toEqual([join('src', 'lib', 'modelClient.js')]);
  });
});

describe('judge', () => {
  it('totals four criteria to a maximum of 100', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer('{"PromptClarity":40,"ResponseClarity":25,"Usefulness":25,"PromptDepth":25}')));
    const scores = await scoreResponse('p', 'r');
    expect(scores.judged).toBe(true);
    expect(totalScore(scores)).toBe(100);
  });

  it('flags an unreadable reply instead of inventing a score', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer('no json here')));
    const scores = await scoreResponse('p', 'r');
    expect(scores.judged).toBe(false);
    expect(totalScore(scores)).toBe(0);
  });
});

describe('battles and leaderboard', () => {
  it('offers four or more free LLMs', () => {
    const free = MODELS.filter((m) => m.slug.endsWith(':free'));
    expect(free.length).toBeGreaterThanOrEqual(4);
  });

  it('has finance tasks in every category', () => {
    for (const type of SCENARIO_TYPES) expect(CHALLENGES.some((c) => c.type === type)).toBe(true);
    expect(CHALLENGES.every((c) => SCENARIO_TYPES.includes(c.type))).toBe(true);
  });

  it('decides winners and enforces rules', () => {
    expect(outcome({ judged: true, total: 80 }, { judged: true, total: 70 })).toBe('win');
    expect(outcome({ judged: false, total: 0 }, { judged: true, total: 70 })).toBe('unjudged');
    expect(promptProblems('one two three', { wordLimit: 2 })).toMatch('word limit');
  });

  it('ranks by wins and ignores unjudged rounds', () => {
    const rows = [
      { email: 'a@x.in', score_a: 60, score_b: 50, win_lose: 'win' },
      { email: 'b@x.in', score_a: 90, score_b: 95, win_lose: 'lose' },
      { email: 'b@x.in', score_a: 0, score_b: 0, win_lose: 'win' },
    ];
    const board = buildLeaderboard(rows);
    expect(board.map((p) => p.email)).toEqual(['a@x.in', 'b@x.in']);
    expect(board[1].battles).toBe(1);
  });
});
