import type { VercelRequest, VercelResponse } from '@vercel/node';

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!STRIPE_SECRET_KEY) {
    return res.status(500).json({ error: 'Stripe secret key not configured' });
  }

  try {
    const { items } = req.body;
    const origin = req.headers.origin || process.env.VERCEL_URL || 'http://localhost:5173';

    const session = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        'mode': 'payment',
        'success_url': `${origin}/?success=true`,
        'cancel_url': `${origin}/cart`,
        ...items.flatMap((item: any, i: number) => [
          [`line_items[${i}][price_data][currency]`, item.price_data.currency],
          [`line_items[${i}][price_data][product_data][name]`, item.price_data.product_data.name],
          [`line_items[${i}][price_data][unit_amount]`, String(item.price_data.unit_amount)],
          [`line_items[${i}][quantity]`, String(item.quantity)],
        ]).reduce((obj: any, [k, v]: [string, string]) => { obj[k] = v; return obj }, {}),
      }),
    }).then((r) => r.json());

    if (session.error) {
      throw new Error(session.error.message);
    }

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(200).json({ url: session.url });
  } catch (err: any) {
    console.error('Checkout error:', err);
    res.status(400).json({ error: err.message });
  }
}
