import "jsr:@supabase/functions-js/edge-runtime.d.ts"

// Supabase Edge Function for Stripe Checkout
// Deploy with: supabase functions deploy checkout

const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY")
const CLIENT_URL = Deno.env.get("CLIENT_URL") // e.g. https://your-site.vercel.app

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    })
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 })
  }

  try {
    const { items } = await req.json()

    const session = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${STRIPE_SECRET_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        "mode": "payment",
        "success_url": `${CLIENT_URL}/?success=true`,
        "cancel_url": `${CLIENT_URL}/cart`,
        ...items.flatMap((item: any, i: number) => [
          [`line_items[${i}][price_data][currency]`, item.price_data.currency],
          [`line_items[${i}][price_data][product_data][name]`, item.price_data.product_data.name],
          [`line_items[${i}][price_data][unit_amount]`, String(item.price_data.unit_amount)],
          [`line_items[${i}][quantity]`, String(item.quantity)],
        ]).reduce((obj: any, [k, v]: [string, string]) => { obj[k] = v; return obj }, {}),
      }),
    }).then((r) => r.json())

    if (session.error) throw new Error(session.error.message)

    return new Response(JSON.stringify({ url: session.url }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    })
  }
})
