import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from '../auth';

const Feedback = () => {
  const { email } = useAuth();
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState(null); // { ok, text }
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const text = message.trim();
    if (!text) {
      setStatus({ ok: false, text: 'Please write something first.' });
      return;
    }
    setBusy(true);
    const { error } = await supabase.from('feedback').insert({ message: text, user_email: email });
    setBusy(false);
    if (error) {
      setStatus({ ok: false, text: 'Could not save your feedback. Please try again.' });
      return;
    }
    setMessage('');
    setStatus({ ok: true, text: 'Thank you, your feedback was saved.' });
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 mb-10 text-center">
      <label htmlFor="feedback" className="block text-2xl mb-4">Feedback</label>
      <textarea
        id="feedback"
        rows="3"
        maxLength={2000}
        value={message}
        onChange={(e) => { setMessage(e.target.value); setStatus(null); }}
        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-hpcl-blue-600 focus:ring-hpcl-blue-600"
      />
      {status && (
        <p role="status" className={`mt-2 text-sm ${status.ok ? 'text-green-700' : 'text-red-600'}`}>{status.text}</p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="mt-4 rounded-lg bg-hpcl-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-hpcl-blue-900 focus:outline-none focus:ring-4 focus:ring-hpcl-orange-400 disabled:opacity-60"
      >
        Submit
      </button>
    </form>
  );
};

export default Feedback;
