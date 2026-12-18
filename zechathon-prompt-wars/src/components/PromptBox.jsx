import React, { useState } from 'react';
import { promptProblems } from '../lib/battle';
import { Button, inputCls } from './ui';

/** Prompt editor with the match rules (word limit, banned words) enforced. */
const PromptBox = ({ onSubmit, disabled, wordLimit, banned, label = 'Submit prompt', value, onChange }) => {
  const [own, setOwn] = useState('');
  const text = value ?? own;
  const setText = onChange ?? setOwn;
  const problem = promptProblems(text, { wordLimit, banned });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim() && !problem) onSubmit(text.trim());
      }}
    >
      <textarea className={inputCls} rows={6} value={text} disabled={disabled} onChange={(e) => setText(e.target.value)} placeholder="Write the prompt you want the AI to follow..." />
      <div className="flex justify-between items-center mt-3 gap-3">
        <span className={`text-sm ${problem ? 'text-red-400' : 'text-gray-400'}`}>
          {problem || `${text.trim() ? text.trim().split(/\s+/).length : 0}${wordLimit ? ` / ${wordLimit}` : ''} words`}
        </span>
        <Button type="submit" variant="success" disabled={disabled || !text.trim() || Boolean(problem)}>{label}</Button>
      </div>
    </form>
  );
};

export default PromptBox;
