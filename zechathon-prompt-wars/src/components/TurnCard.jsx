import React from 'react';
import { SCORE_KEYS } from '../lib/modelClient';
import { Card } from './ui';

const LABELS = { PromptClarity: 'Prompt clarity', ResponseClarity: 'Response clarity', Usefulness: 'Usefulness', PromptDepth: 'Prompt depth' };

/** One player's prompt, the model's answer and the judge's marks. */
const TurnCard = ({ name, turn, winner }) => (
  <Card title={name} className={winner ? 'border-brand-green' : ''}>
    <p className="text-xs uppercase text-gray-500 mb-1">Prompt</p>
    <p className="text-sm text-gray-300 whitespace-pre-wrap mb-4">{turn.prompt}</p>
    <p className="text-xs uppercase text-gray-500 mb-1">Answer · {turn.modelUsed}</p>
    <div className="text-sm whitespace-pre-wrap max-h-56 overflow-y-auto bg-black/30 rounded-lg p-3 mb-4">{turn.response}</div>
    {turn.judged ? (
      <>
        {SCORE_KEYS.map((key) => (
          <div key={key} className="mb-2">
            <div className="flex justify-between text-xs"><span className="text-gray-400">{LABELS[key]}</span><span>{turn.scores[key]}/25</span></div>
            <div className="h-1.5 bg-gray-700 rounded-full"><div className="h-1.5 bg-brand-cyan rounded-full" style={{ width: `${turn.scores[key] * 4}%` }} /></div>
          </div>
        ))}
        <p className="text-2xl font-bold font-orbitron mt-3">{turn.total}<span className="text-sm text-gray-400">/100</span></p>
        <p className="text-xs text-gray-400 mt-1">{turn.scores.Explanation}</p>
      </>
    ) : (
      <p className="text-yellow-300 text-sm">Not scored: {turn.scores.Explanation}</p>
    )}
  </Card>
);

export default TurnCard;
