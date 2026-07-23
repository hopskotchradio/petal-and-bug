import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`
}

export default function CartPage() {
  const { items, remove, updateQty, clear, total } = useCart()
  const [checkingOut, setCheckingOut] = useState(false)

  async function handleCheckout() {
    if (items.length === 0) return
    setCheckingOut(true)

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(i => ({
            price_data: {
              currency: 'usd',
              product_data: { name: i.product.name, images: i.product.image_url ? [i.product.image_url] : [] },
              unit_amount: i.product.price,
            },
            quantity: i.quantity,
          })),
        }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        alert('Checkout failed.')
      }
    } catch (e) {
      console.error(e)
      alert('Checkout error.')
    } finally {
      setCheckingOut(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen p-6">
        <Link to="/" className="text-sm text-gray-500 hover:underline">← Back to store</Link>
        <div className="mt-12 text-center">
          <p className="text-gray-500">Your cart is empty.</p>
          <Link to="/" className="mt-4 inline-block px-4 py-2 border rounded hover:bg-gray-50">Browse items</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6 max-w-2xl mx-auto">
      <Link to="/" className="text-sm text-gray-500 hover:underline">← Back to store</Link>
      <h2 className="text-2xl font-semibold mt-6">Cart</h2>

      <div className="mt-6 space-y-4">
        {items.map(({ product, quantity }) => (
          <div key={product.id} className="flex items-center gap-4 border rounded p-4">
            <div className="w-20 h-20 bg-gray-100 rounded overflow-hidden shrink-0">
              {product.image_url ? (
                <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No img</div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium truncate">{product.name}</h3>
              <p className="text-sm text-gray-600">{formatPrice(product.price)} each</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQty(product.id, quantity - 1)}
                className="w-8 h-8 border rounded flex items-center justify-center hover:bg-gray-50"
              >
                −
              </button>
              <span className="w-8 text-center">{quantity}</span>
              <button
                onClick={() => updateQty(product.id, quantity + 1)}
                className="w-8 h-8 border rounded flex items-center justify-center hover:bg-gray-50"
              >
                +
              </button>
            </div>
            <div className="text-right min-w-[80px]">
              <p className="font-semibold">{formatPrice(product.price * quantity)}</p>
              <button
                onClick={() => remove(product.id)}
                className="text-xs text-red-500 hover:underline mt-1"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 pt-6 border-t flex items-center justify-between">
        <button onClick={clear} className="text-sm text-gray-500 hover:underline">Clear cart</button>
        <div className="text-right">
          <p className="text-xl font-semibold">{formatPrice(total)}</p>
          <button
            onClick={handleCheckout}
            disabled={checkingOut}
            className="mt-2 px-6 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50"
          >
            {checkingOut ? 'Redirecting…' : 'Checkout with Stripe'}
          </button>
        </div>
      </div>
    </div>
  )
}
