# petal & bug

Barebones art store. Gallery + cart + admin.

## Stack

- Vite + React + TypeScript
- Tailwind CSS
- Supabase (DB, Auth, Storage)
- Stripe Checkout

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the schema in `supabase/schema.sql` in the SQL Editor
3. Go to Auth → Settings and enable Email provider
4. Create an admin user manually or via the Auth UI
5. Create a storage bucket called `product-images` (public)

### 2. Stripe

1. Get your secret key from [stripe.com](https://stripe.com)
2. Deploy the edge function:
   ```bash
   supabase functions deploy checkout
   ```
3. Set secrets:
   ```bash
   supabase secrets set STRIPE_SECRET_KEY=sk_test_xxx
   supabase secrets set CLIENT_URL=https://your-site.vercel.app
   ```

### 3. Local dev

```bash
npm install
cp .env.example .env
# Fill in your Supabase credentials
npm run dev
```

### 4. Deploy

```bash
npm run build
```

Host the `dist` folder on Vercel, Netlify, or wherever.

## Routes

| Route | What |
|-------|------|
| `/` | Store (gallery) |
| `/cart` | Cart + Stripe checkout |
| `/admin` | Login + product CRUD |
