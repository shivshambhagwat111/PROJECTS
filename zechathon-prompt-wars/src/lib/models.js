// The one model catalogue every page uses. Slugs are OpenRouter free-tier models;
// free line-ups change often, so modelClient falls back to the free router if one disappears.
export const MODELS = [
  { id: 'gemma-31b', name: 'Google Gemma 4 31B', slug: 'google/gemma-4-31b-it:free', color: 'from-blue-500 to-cyan-400', tag: 'Free', strengths: ['Clear writing', 'Summaries', 'Instruction following'], recommendedFor: 'General, Writing' },
  { id: 'nemotron-ultra', name: 'NVIDIA Nemotron 3 Ultra', slug: 'nvidia/nemotron-3-ultra-550b-a55b:free', color: 'from-green-500 to-lime-400', tag: 'Free', strengths: ['Very large model', 'Deep reasoning', 'Analysis'], recommendedFor: 'Analysis, Strategy' },
  { id: 'glm', name: 'Z.ai GLM 5.3', slug: 'z-ai/glm-5.3:free', color: 'from-violet-500 to-fuchsia-400', tag: 'Free', strengths: ['Code', 'Structured output', 'Planning'], recommendedFor: 'Coding, Technical' },
  { id: 'gemma-26b', name: 'Google Gemma 4 26B', slug: 'google/gemma-4-26b-a4b-it:free', color: 'from-sky-500 to-indigo-400', tag: 'Free', strengths: ['Faster replies', 'Concise', 'Q&A'], recommendedFor: 'Speed, Q&A' },
  { id: 'lfm', name: 'Liquid LFM 3', slug: 'liquid/lfm-3-1.7b:free', color: 'from-amber-500 to-orange-400', tag: 'Small', strengths: ['Small and quick', 'Short tasks', 'Chat'], recommendedFor: 'Speed, Short answers' },
  { id: 'auto', name: 'Auto (free router)', slug: 'openrouter/free', color: 'from-slate-500 to-slate-300', tag: 'Auto', strengths: ['Picks any available free model', 'Most reliable', 'Varies per call'], recommendedFor: 'Reliability' },
  { id: 'cohere', name: 'Cohere Command A', slug: 'command-a-03-2025', provider: 'cohere', color: 'from-rose-500 to-pink-400', tag: 'Cohere key', strengths: ['Business writing', 'Retrieval style', 'Multilingual'], recommendedFor: 'Enterprise' },
];

export const DEFAULT_MODEL_ID = 'gemma-31b';

export const getModel = (idOrName) =>
  MODELS.find((m) => m.id === idOrName || m.name === idOrName) || MODELS[0];
