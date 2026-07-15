import { createPagesServerClient } from '@supabase/auth-helpers-nextjs';
import DashboardLayout from '../../components/DashboardLayout';

export async function getServerSideProps(ctx) {
  const supabase = createPagesServerClient(ctx);
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return { redirect: { destination: '/login', permanent: false } };

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', session.user.id)
    .maybeSingle();

  return { props: { initialSession: session, subscription: subscription || { plan: 'free', status: 'trial' } } };
}

const PLANS = [
  { id: 'pro', name: 'Pro Learner', price: '₦15,000/month', priceEnv: 'pro' },
  { id: 'allaccess', name: 'All-Access', price: '₦35,000/month', priceEnv: 'allaccess' }
];

export default function Billing({ subscription }) {
  async function upgrade(planId) {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: planId })
    });
    const { url, error } = await res.json();
    if (error) { alert(error); return; }
    window.location.href = url; // redirect to real Paystack Checkout
  }

  return (
    <DashboardLayout active="billing">
      <h2 style={{ fontSize: '1.4rem' }}>Billing &amp; Plan</h2>
      <div className="card" style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <b style={{ fontFamily: "'Space Grotesk'", fontSize: '1.1rem', textTransform: 'capitalize' }}>{subscription.plan} plan</b>
          <p style={{ color: 'var(--text-soft)', fontSize: '.85rem', marginTop: 4 }}>
            {subscription.current_period_end ? `Renews ${new Date(subscription.current_period_end).toLocaleDateString()}` : 'No active billing period'}
          </p>
        </div>
        <span className={`status-pill ${subscription.status}`}>{subscription.status}</span>
      </div>

      <div className="plan-grid">
        {PLANS.map(p => (
          <div key={p.id} className="card">
            <h4>{p.name}</h4>
            <p style={{ fontSize: '1.3rem', fontFamily: "'Space Grotesk'", margin: '8px 0' }}>{p.price}</p>
            <button
              className="btn btn-primary btn-block"
              disabled={subscription.plan === p.id}
              onClick={() => upgrade(p.id)}
            >
              {subscription.plan === p.id ? 'Current plan' : `Switch to ${p.name}`}
            </button>
          </div>
        ))}
      </div>
      <p style={{ marginTop: 20, fontSize: '.8rem', color: 'var(--text-soft)' }}>
        Payments are processed securely by Paystack. Card details never touch this server.
      </p>
    </DashboardLayout>
  );
}
