export const PATHS = [
  { id: 'beginner', title: 'Beginner Path', description: 'The parts of a good prompt', lessons: [
    { id: 'goal', title: 'State the goal', text: 'Say what you want produced and why. "Tell me about this company" leaves the model guessing. "Assess whether this company can repay a one-year loan, in 150 words" does not.' },
    { id: 'context', title: 'Give context', text: 'Say who it is for, what they already know and what the situation is. The model only knows what the prompt tells it.' },
    { id: 'format', title: 'Ask for a format', text: 'Name the shape you want: a numbered list, a table, three short paragraphs. Include a length.' },
  ] },
  { id: 'intermediate', title: 'Intermediate Path', description: 'Constraints and examples', lessons: [
    { id: 'constraints', title: 'Set constraints', text: 'Give the figures, the time horizon, the currency and what to avoid. In finance work, ask the model to show its calculation and to list assumptions instead of inventing numbers.' },
    { id: 'examples', title: 'Show an example', text: 'One or two examples of the output you want communicate style better than adjectives. Vary them, or the model will copy them too closely.' },
    { id: 'role', title: 'Assign a role', text: 'A role such as "You are a cautious credit analyst" sets the viewpoint. Pair it with a concrete task; a role on its own does little.' },
  ] },
  { id: 'advanced', title: 'Advanced Path', description: 'Reasoning and evaluation', locked: true, lessons: [
    { id: 'steps', title: 'Break work into steps', text: 'For multi-part problems, ask for the analysis first and the recommendation second, so the conclusion rests on the reasoning.' },
    { id: 'criteria', title: 'Define success', text: 'Tell the model how the answer will be judged and ask it to check its draft against those points before replying.' },
    { id: 'iterate', title: 'Test and revise', text: 'Run the prompt, find what went wrong, change one thing and run it again. Battle analytics shows which criterion lost you points.' },
  ] },
];

export const QUIZZES = [
  { id: 'basics', title: 'Prompt Basics Quiz', questions: [
    { q: 'Which prompt will usually work best?', options: ['Tell me about ratios', 'Calculate the current ratio from these figures and explain it in two lines', 'RATIOS NOW'], answer: 1 },
    { q: 'Why include context?', options: ['The model cannot see your situation', 'Longer prompts always score higher', 'It changes the model'], answer: 0 },
    { q: 'What helps control the shape of an answer?', options: ['Asking politely twice', 'Naming the format and length', 'Using capitals'], answer: 1 },
  ] },
  { id: 'judging', title: 'Battle Scoring Quiz', questions: [
    { q: 'How many criteria does the judge use?', options: ['2', '4', '10'], answer: 1 },
    { q: 'What is the maximum total score?', options: ['25', '50', '100'], answer: 2 },
    { q: 'What if the judge cannot score a round?', options: ['You lose', 'It is marked unjudged and can be retried', 'A random score is given'], answer: 1 },
  ] },
];
