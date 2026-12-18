// Battle rules shared by every mode: challenges, one player's turn, and recording results.
import supabase from '../supabaseClient';
import { generateResponse, scoreResponse, totalScore, SCORE_KEYS } from './modelClient';
import { saveMatch, newId } from './storage';

export const SCENARIO_TYPES = ['Financial Analysis', 'Valuation', 'Risk', 'Personal Finance'];

// Real finance tasks with their own figures, so a model can answer without outside data.
export const CHALLENGES = [
  { type: 'Financial Analysis', text: 'A retailer\'s revenue grew from ₹120 crore to ₹138 crore, but net profit fell from ₹9.6 crore to ₹8.3 crore. Find the likely causes and the ratios that would confirm each.' },
  { type: 'Financial Analysis', text: 'A firm has current assets of ₹45 lakh (₹28 lakh of it inventory) and current liabilities of ₹30 lakh. Work out the current and quick ratios and explain its liquidity position.' },
  { type: 'Financial Analysis', text: 'Marketing was budgeted at ₹12 lakh and spent ₹15.6 lakh; sales were budgeted at ₹2 crore and reached ₹2.1 crore. Write the variance commentary for the CFO.' },
  { type: 'Financial Analysis', text: 'A SaaS start-up has ₹1.8 crore in cash, ₹22 lakh monthly revenue and ₹37 lakh monthly costs. Calculate burn and runway, then plan how to reach 18 months.' },
  { type: 'Valuation', text: 'A business will produce free cash flows of ₹10, ₹12 and ₹14 crore over three years, then grow at 4%. Value it at a 12% discount rate and state your assumptions.' },
  { type: 'Valuation', text: 'Two listed companies in one sector trade at P/E 18 and P/E 32. Explain what could justify the gap and what to check before calling either one cheap.' },
  { type: 'Valuation', text: 'A ₹1,000 bond pays a 7% annual coupon and has 3 years left. Market yields rise to 9%. Price it and explain why the price moved.' },
  { type: 'Valuation', text: 'A machine costs ₹25 lakh and saves ₹7 lakh a year for 5 years. At a 10% cost of capital, should the firm buy it?' },
  { type: 'Risk', text: 'A borrower earns ₹80,000 a month, already pays ₹28,000 in EMIs and wants a new loan with an ₹18,000 EMI. Give a credit decision with reasons.' },
  { type: 'Risk', text: 'A card shows five small online payments in two minutes, then a large purchase in another country. Design the fraud checks and the customer response.' },
  { type: 'Risk', text: 'An investor has 70% of a portfolio in one sector. Explain the concentration risk and propose a rebalancing plan with its trade-offs.' },
  { type: 'Risk', text: 'An exporter will receive 500,000 US dollars in 90 days. Compare the ways to hedge the currency risk and recommend one.' },
  { type: 'Personal Finance', text: 'A 22-year-old earns ₹35,000 a month and owes ₹60,000 on a credit card at 36% a year. Build a 12-month money plan.' },
  { type: 'Personal Finance', text: 'Compare a ₹5,000 monthly SIP with investing ₹6 lakh at once, both over 10 years. State your assumptions.' },
  { type: 'Personal Finance', text: 'Explain to a first-year student what compounding and inflation do to ₹1 lakh left in a savings account for 15 years.' },
  { type: 'Personal Finance', text: 'A family has a ₹40 lakh, 20-year home loan at 8.5% and a spare ₹2 lakh. Should they prepay or invest it?' },
];

export const pickChallenge = (type, avoid) => {
  let pool = CHALLENGES.filter((c) => (!type || c.type === type) && c.text !== avoid);
  if (!pool.length) pool = CHALLENGES;
  return pool[Math.floor(Math.random() * pool.length)].text;
};

export const promptProblems = (prompt, { wordLimit, banned = [] } = {}) => {
  const words = prompt.trim() ? prompt.trim().split(/\s+/).length : 0;
  if (wordLimit && words > wordLimit) return `Over the word limit (${words}/${wordLimit}).`;
  const used = banned.filter((w) => w && prompt.toLowerCase().includes(w.toLowerCase()));
  return used.length ? `Remove the banned word${used.length > 1 ? 's' : ''}: ${used.join(', ')}` : '';
};

/** Model answers the player's prompt, then the judge scores it. Throws only if generation fails. */
export async function playTurn({ challenge, prompt, modelId, system, maxTokens }) {
  const { text, modelUsed } = await generateResponse(
    `Challenge: ${challenge}\n\nPlayer's prompt:\n${prompt}`,
    modelId,
    { system: system || 'Complete the challenge by following the player\'s prompt. Stay under 300 words.', maxTokens },
  );
  const scores = await scoreResponse(`Challenge: ${challenge}\nPlayer's prompt: ${prompt}`, text);
  return { prompt, response: text, modelUsed, scores, total: totalScore(scores), judged: scores.judged };
}

const AI_STYLE = {
  Easy: 'Write a short, simple one-sentence prompt, the kind a complete beginner would write.',
  Medium: 'Write a reasonably clear prompt of two or three sentences.',
  Hard: 'Write an expert prompt with role, context, constraints and output format.',
};

/** The AI opponent writes its own prompt for the challenge, then plays it like a human would. */
export async function playAiTurn({ challenge, modelId, difficulty = 'Medium' }) {
  const { text } = await generateResponse(
    `Challenge: ${challenge}\n\n${AI_STYLE[difficulty] || AI_STYLE.Medium} Reply with the prompt only.`,
    modelId,
    { temperature: 0.9 },
  );
  return playTurn({ challenge, prompt: text, modelId });
}

export const outcome = (left, right) => {
  if (!left.judged || !right.judged) return 'unjudged';
  if (left.total === right.total) return 'draw';
  return left.total > right.total ? 'win' : 'lose';
};

export const averageTotal = (turns) =>
  turns.length ? Math.round(turns.reduce((s, t) => s + t.total, 0) / turns.length) : 0;

export const criteriaAverages = (turns) =>
  Object.fromEntries(
    SCORE_KEYS.map((k) => [k, turns.length ? Math.round((turns.reduce((s, t) => s + (t.scores?.[k] || 0), 0) / turns.length) * 10) / 10 : 0]),
  );

/**
 * Save a finished match on this device; vs-AI matches by a logged-in player also go to the
 * `vsai` table, which feeds the leaderboard.
 */
export async function recordMatch(match) {
  const record = { id: newId(), createdAt: new Date().toISOString(), ...match };
  saveMatch(record);

  if (record.mode === 'ai' && record.result !== 'unjudged') {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const [round] = record.rounds;
      const { error } = await supabase.from('vsai').insert({
        email: session.user.email,
        prompt: round.left.prompt,
        model_a: round.left.modelUsed,
        model_b: round.right.modelUsed,
        score_a: round.left.total,
        score_b: round.right.total,
        win_lose: record.result,
      });
      if (error) return { record, warning: `Saved on this device, but not to the leaderboard: ${error.message}` };
      record.cloud = true;
      saveMatch(record);
    }
  }
  return { record };
}
