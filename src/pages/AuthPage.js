import React, { useState } from 'react';
import axios from 'axios';

function AuthPage({ apiUrl, onSignIn }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitForm = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const path = mode === 'login' ? '/login' : '/signup';
      const response = await axios.post(apiUrl + path, { name, email, password });
      if (response.data.error) {
        setError(response.data.error);
      }
      else {
        onSignIn(response.data.user);
      }
    }
    catch (requestError) {
      setError('Could not connect to the server. Start XAMPP and the backend, then try again.');
    }
    setLoading(false);
  };

  return <div className="auth-screen">
    <section className="auth-card">
      <div className="auth-brand"><div className="brand-mark" aria-hidden="true">✚</div><div><strong>HealthTrack</strong><small>Everyday wellness</small></div></div>
      <p className="eyebrow">Your personal wellness space</p>
      <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
      <p className="auth-description">Track movement, meals, water, and mindfulness in one place.</p>
      <form className="stacked-form" onSubmit={submitForm}>
        {mode === 'signup' && <label>Name<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" /></label>}
        <label>Email<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
        <label>Password<input type="password" minLength="6" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" /></label>
        {error && <div className="form-notice" role="alert">{error}</div>}
        <button className="button button-primary" type="submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
      </form>
      <p className="auth-switch">{mode === 'login' ? 'New to HealthTrack?' : 'Already have an account?'} <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}>{mode === 'login' ? 'Sign up' : 'Log in'}</button></p>
      <p className="disclaimer">HealthTrack is a personal organization tool, not medical advice.</p>
    </section>
  </div>;
}

export default AuthPage;
