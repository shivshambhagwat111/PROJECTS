import React, { useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import AuthForm, { Field, inputClass } from './components/AuthForm';
import { authErrorMessage } from './auth';
import { supabase, supabaseConfigured } from "./supabaseClient";

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!supabaseConfigured) {
      setError('Supabase is not configured. See frontend/.env.example.');
      return;
    }
    setBusy(true);
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (loginError) {
      setError(authErrorMessage(loginError));
      return;
    }
    navigate('/dashboard');
  };

  return (
    <AuthForm
      title="Sign in to your account"
      submitLabel="Sign in"
      onSubmit={handleSubmit}
      busy={busy}
      error={error}
      footer={<>
        Not a member?
        <Link to="/register" className="block font-semibold text-hpcl-blue-600 hover:text-hpcl-blue-900">Register for free</Link>
      </>}
    >
      <Field id="email" label="Email address">
        <input id="email" type="email" autoComplete="email" required value={email}
          onChange={(e) => setEmail(e.target.value)} className={inputClass} />
      </Field>
      <Field id="password" label="Password">
        <input id="password" type="password" autoComplete="current-password" required value={password}
          onChange={(e) => setPassword(e.target.value)} className={inputClass} />
      </Field>
    </AuthForm>
  );
};

export default Login;
