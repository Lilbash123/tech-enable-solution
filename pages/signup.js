import { useState } from 'react';
import { useRouter } from 'next/router';
import { useSupabaseClient } from '@supabase/auth-helpers-react';
import Link from 'next/link';

export default function Signup() {
  const supabase = useSupabaseClient();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } }
    });
    setLoading(false);
    if (error) {
      setMsg({ type: 'error', text: error.message });
      return;
    }
    setMsg({ type: 'success', text: 'Account created — check your email to confirm, then log in.' });
    setTimeout(() => router.push('/login'), 1800);
  }

  return (
    <div className="auth-shell">
      <div className="auth-box card">
        <h2 style={{ fontSize: '1.4rem', marginBottom: 6 }}>Create your account</h2>
        <p style={{ color: 'var(--text-soft)', fontSize: '.9rem' }}>Free to join.</p>
        <form onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="name">Full name</label>
          <input className="field-input" id="name" required value={name} onChange={e => setName(e.target.value)} />
          <label className="field-label" htmlFor="email">Email</label>
          <input className="field-input" id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} />
          <label className="field-label" htmlFor="password">Password</label>
          <input className="field-input" id="password" type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} />
          {msg && <p className={`form-msg ${msg.type}`}>{msg.text}</p>}
          <button className="btn btn-primary btn-block" style={{ marginTop: 16 }} disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>
        <p style={{ marginTop: 16, fontSize: '.85rem', textAlign: 'center' }}>
          Already have an account? <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>Log in</Link>
        </p>
      </div>
    </div>
  );
}
