import { useRouter } from 'next/router';
import Link from 'next/link';
import { useSupabaseClient } from '@supabase/auth-helpers-react';

export default function DashboardLayout({ children, active }) {
  const supabase = useSupabaseClient();
  const router = useRouter();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/login');
  }

  const links = [
    { href: '/dashboard', label: 'Overview', key: 'overview' },
    { href: '/dashboard/courses', label: 'My Courses', key: 'courses' },
    { href: '/dashboard/billing', label: 'Billing & Plan', key: 'billing' }
  ];

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div style={{ fontFamily: "'Space Grotesk'", fontWeight: 700, padding: '0 12px 20px' }}>
          Tech Enable Solution
        </div>
        {links.map(l => (
          <Link key={l.key} href={l.href} className={active === l.key ? 'active' : ''}>{l.label}</Link>
        ))}
        <button onClick={handleLogout} className="btn btn-ghost btn-block" style={{ marginTop: 20 }}>Log Out</button>
      </aside>
      <main className="app-main">{children}</main>
    </div>
  );
}
