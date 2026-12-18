import React, { useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import AuthForm, { Field, inputClass } from './components/AuthForm';
import { authErrorMessage } from './auth';
import { supabase, supabaseConfigured } from "./supabaseClient";

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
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
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { role } },
    });
    setBusy(false);
    if (signUpError) {
      setError(authErrorMessage(signUpError));
      return;
    }
    if (!data.session) {
      // Email confirmation is enabled in Supabase: no session until the link is clicked.
      setError('Account created. Check your email to confirm it, then log in.');
      return;
    }
    navigate('/dashboard');
  };

  return (
    <AuthForm
      title="Register your account"
      submitLabel="Register"
      onSubmit={handleSubmit}
      busy={busy}
      error={error}
      footer={<>
        Already a member?
        <Link to="/login" className="block font-semibold text-hpcl-blue-600 hover:text-hpcl-blue-900">Log in</Link>
      </>}
    >
      <Field id="email" label="Email address">
        <input id="email" type="email" autoComplete="email" required value={email}
          onChange={(e) => setEmail(e.target.value)} className={inputClass} />
      </Field>
      <Field id="password" label="Password">
        <input id="password" type="password" autoComplete="new-password" required minLength={6} value={password}
          onChange={(e) => setPassword(e.target.value)} className={inputClass} />
      </Field>
      <Field id="role" label="Role">
        <select id="role" required value={role} onChange={(e) => setRole(e.target.value)} className={inputClass}>
          <option value="" disabled>Select your role</option>
          <option value="Manager">Manager (can access Inspection Planner)</option>
          <option value="Engineer">Engineer</option>
          <option value="Operator">Operator</option>
        </select>
      </Field>
    </AuthForm>
  );
};

export default Register;
