import crypto from 'crypto';
import { buffer } from 'micro';
import { supabaseAdmin } from '../../lib/supabaseAdmin';

// Paystack requires the raw, unparsed request body to verify the signature.
export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const rawBody = await buffer(req);
  const signature = req.headers['x-paystack-signature'];

  const expectedSignature = crypto
    .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
    .update(rawBody)
    .digest('hex');

  if (!signature || signature !== expectedSignature) {
    console.error('Webhook signature verification failed');
    return res.status(400).send('Webhook Error: invalid signature');
  }

  let event;
  try {
    event = JSON.parse(rawBody.toString());
  } catch (err) {
    return res.status(400).send('Webhook Error: invalid payload');
  }

  try {
    switch (event.event) {
      // Fired immediately after a successful checkout charge
      case 'charge.success': {
        const data = event.data;
        const userId = data.metadata?.supabase_user_id;
        const plan = data.metadata?.plan;
        if (userId) {
          await supabaseAdmin.from('subscriptions').upsert({
            user_id: userId,
            paystack_customer_code: data.customer?.customer_code,
            paystack_subscription_code: data.plan_object?.plan_code || null,
            plan,
            status: 'active',
            current_period_end: null, // set once Paystack sends subscription.create
            updated_at: new Date().toISOString()
          });
        }
        break;
      }

      // Fired when Paystack finishes attaching the customer to a recurring plan
      case 'subscription.create': {
        const data = event.data;
        await supabaseAdmin
          .from('subscriptions')
          .update({
            status: 'active',
            paystack_subscription_code: data.subscription_code,
            current_period_end: data.next_payment_date ? new Date(data.next_payment_date).toISOString() : null,
            updated_at: new Date().toISOString()
          })
          .eq('paystack_customer_code', data.customer?.customer_code);
        break;
      }

      // Fired when a subscription is cancelled (by user or after failed retries)
      case 'subscription.disable': {
        const data = event.data;
        await supabaseAdmin
          .from('subscriptions')
          .update({
            status: 'canceled',
            updated_at: new Date().toISOString()
          })
          .eq('paystack_subscription_code', data.subscription_code);
        break;
      }

      // Fired on each recurring billing attempt (success or failure)
      case 'invoice.update': {
        const data = event.data;
        const subCode = data.subscription?.subscription_code;
        if (!subCode) break;

        if (data.status === 'success') {
          await supabaseAdmin
            .from('subscriptions')
            .update({
              status: 'active',
              current_period_end: data.subscription?.next_payment_date
                ? new Date(data.subscription.next_payment_date).toISOString()
                : null,
              updated_at: new Date().toISOString()
            })
            .eq('paystack_subscription_code', subCode);
        } else if (data.status === 'failed') {
          await supabaseAdmin
            .from('subscriptions')
            .update({ status: 'past_due', updated_at: new Date().toISOString() })
            .eq('paystack_subscription_code', subCode);
        }
        break;
      }

      default:
        break; // ignore other event types
    }
    return res.status(200).json({ received: true });
  } catch (err) {
    console.error('Webhook handler error:', err.message);
    return res.status(500).json({ error: err.message });
  }
}
