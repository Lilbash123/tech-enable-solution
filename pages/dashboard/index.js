import { createPagesServerClient } from '@supabase/auth-helpers-nextjs';
import DashboardLayout from '../../components/DashboardLayout';

export async function getServerSideProps(ctx) {
  const supabase = createPagesServerClient(ctx);
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return { redirect: { destination: '/login', permanent: false } };
  }

  const { data: enrollments } = await supabase
    .from('enrollments')
    .select('course_id, progress_pct, courses(title, icon)')
    .eq('user_id', session.user.id);

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', session.user.id)
    .maybeSingle();

  return {
    props: {
      initialSession: session,
      user: session.user,
      enrollments: enrollments || [],
      subscription: subscription || { plan: 'free', status: 'trial' }
    }
  };
}

export default function DashboardOverview({ user, enrollments, subscription }) {
  const completed = enrollments.filter(e => e.progress_pct === 100).length;

  return (
    <DashboardLayout active="overview">
      <h2 style={{ fontSize: '1.4rem' }}>Welcome back, {user.user_metadata?.full_name?.split(' ')[0] || 'there'}!</h2>
      <div className="stat-grid">
        <div className="stat-card"><b>{enrollments.length}</b>Courses enrolled</div>
        <div className="stat-card"><b>{completed}</b>Courses completed</div>
        <div className="stat-card">
          <span className={`status-pill ${subscription.status}`}>{subscription.status}</span>
          <div style={{ marginTop: 6, fontSize: '.8rem', color: 'var(--text-soft)' }}>Subscription status</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h4>Continue learning</h4>
        {enrollments.length === 0 && <p style={{ color: 'var(--text-soft)' }}>No courses yet — head to My Courses to enroll.</p>}
        {enrollments.map(e => (
          <div key={e.course_id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <span>{e.courses?.icon} {e.courses?.title}</span>
            <b>{e.progress_pct}%</b>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
