import { createPagesServerClient } from '@supabase/auth-helpers-nextjs';

const PLAN_CODES = {
  pro: process.env.PAYSTACK_PRO_PLAN_CODE,
  allaccess: process.env.PAYSTACK_ALLACCESS_PLAN_CODE
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const supabase = createPagesServerClient({ req, res });
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return res.status(401).json({ error: 'Not logged in' });

  const { plan } = req.body;
  const planCode = PLAN_CODES[plan];
  if (!planCode) return res.status(400).json({ error: 'Unknown plan' });

  try {
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: session.user.email,
        plan: planCode,
        metadata: { supabase_user_id: session.user.id, plan },
        callback_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/billing?success=true`
      })
    });

    const result = await response.json();
    if (!result.status) {
      return res.status(500).json({ error: result.message || 'Paystack initialization failed' });
    }

    // authorization_url is Paystack's hosted checkout page — redirect the user there
    return res.status(200).json({ url: result.data.authorization_url });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
