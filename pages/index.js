import Link from 'next/link';

export default function Home() {
  return (
    <div className="auth-shell">
      <div className="auth-box" style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.6rem', marginBottom: 12 }}>Tech Enable Solution</h1>
        <p style={{ color: 'var(--text-soft)', marginBottom: 24 }}>
          This is the learning platform app. Log in or create an account to reach your dashboard.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <Link href="/login" className="btn btn-primary">Log In</Link>
          <Link href="/signup" className="btn btn-ghost">Sign Up</Link>
        </div>
      </div>
    </div>
  );
}
