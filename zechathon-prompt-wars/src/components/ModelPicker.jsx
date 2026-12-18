import React, { useState } from 'react';
import { FiSearch, FiCheck } from 'react-icons/fi';
import { MODELS } from '../lib/models';
import { Button, Modal, ModelBadge, inputCls } from './ui';

const ModelPicker = ({ value, onChange }) => {
  const [search, setSearch] = useState('');
  const [comparing, setComparing] = useState(false);
  const q = search.trim().toLowerCase();
  const shown = MODELS.filter((m) => !q || `${m.name} ${m.recommendedFor} ${m.strengths.join(' ')}`.toLowerCase().includes(q));

  return (
    <>
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input className={`${inputCls} pl-10`} placeholder="Search models..." aria-label="Search models" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Button variant="violet" onClick={() => setComparing(true)}>Compare</Button>
      </div>
      {!shown.length && <p className="text-gray-400 text-sm">No model matches "{search}".</p>}
      <div className="space-y-3">
        {shown.map((model) => (
          <button type="button" key={model.id} onClick={() => onChange(model.id)} className={`w-full text-left flex gap-4 p-4 rounded-xl border-2 transition ${value === model.id ? 'border-brand-cyan bg-brand-cyan/10' : 'border-gray-800 bg-gray-900/50 hover:border-gray-600'}`}>
            <ModelBadge model={model} />
            <span className="flex-1">
              <span className="flex items-center gap-3 flex-wrap">
                <span className="font-bold">{model.name}</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-green-500/20 text-green-300">{model.tag}</span>
              </span>
              <span className="block text-xs text-gray-400 mt-1">{model.strengths.join(' · ')}</span>
              <span className="block text-xs text-gray-500">Recommended for {model.recommendedFor}</span>
            </span>
            {value === model.id && <FiCheck className="text-brand-cyan" />}
          </button>
        ))}
      </div>
      {comparing && (
        <Modal wide title="Compare models" onClose={() => setComparing(false)}>
          <table className="w-full text-sm text-left">
            <thead className="text-gray-400"><tr><th className="p-2">Model</th><th className="p-2">Strengths</th><th className="p-2">Best for</th><th className="p-2" /></tr></thead>
            <tbody>
              {MODELS.map((m) => (
                <tr key={m.id} className="border-t border-gray-800">
                  <td className="p-2 font-semibold">{m.name}</td>
                  <td className="p-2">{m.strengths.join(', ')}</td>
                  <td className="p-2">{m.recommendedFor}</td>
                  <td className="p-2"><Button className="text-xs py-1 px-3" onClick={() => { onChange(m.id); setComparing(false); }}>Use</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Modal>
      )}
    </>
  );
};

export default ModelPicker;
