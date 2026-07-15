import { useState } from 'react';
import { useRouter } from 'next/router';
import { useSupabaseClient } from '@supabase/auth-helpers-react';
import Link from 'next/link';

export default function Login() {
  const supabase = useSupabaseClient();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setMsg({ type: 'error', text: error.message });
      return;
    }
    router.push('/dashboard');
  }

  return (
    <div className="auth-shell">
      <div className="auth-box card">
        <h2 style={{ fontSize: '1.4rem', marginBottom: 6 }}>Log in</h2>
        <p style={{ color: 'var(--text-soft)', fontSize: '.9rem' }}>Welcome back.</p>
        <form onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="email">Email</label>
          <input className="field-input" id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} />
          <label className="field-label" htmlFor="password">Password</label>
          <input className="field-input" id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} />
          {msg && <p className={`form-msg ${msg.type}`}>{msg.text}</p>}
          <button className="btn btn-primary btn-block" style={{ marginTop: 16 }} disabled={loading}>
            {loading ? 'Logging in…' : 'Log In'}
          </button>
        </form>
        <p style={{ marginTop: 16, fontSize: '.85rem', textAlign: 'center' }}>
          New here? <Link href="/signup" style={{ color: 'var(--primary)', fontWeight: 700 }}>Create an account</Link>
        </p>
      </div>
    </div>
  );
}
