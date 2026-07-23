import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts } from '../lib/supabase'
import { useCart } from '../contexts/CartContext'
import type { Product } from '../types'

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`
}

export default function StorePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const { add, count } = useCart()

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="p-8">Loading…</div>

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b">
        <h1 className="text-xl font-semibold">petal & bug</h1>
        <Link to="/cart" className="relative px-4 py-2 border rounded hover:bg-gray-50">
          Cart
          {count > 0 && (
            <span className="absolute -top-2 -right-2 bg-black text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
              {count}
            </span>
          )}
        </Link>
      </header>

      {/* Gallery */}
      <main className="p-6">
        {products.length === 0 ? (
          <p className="text-gray-500">No items available.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map(p => (
              <div key={p.id} className="border rounded overflow-hidden">
                <div className="aspect-square bg-gray-100">
                  {p.image_url ? (
                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">No image</div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-medium">{p.name}</h3>
                  {p.description && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{p.description}</p>}
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-semibold">{formatPrice(p.price)}</span>
                    <button
                      onClick={() => add(p)}
                      className="px-3 py-1 text-sm border rounded hover:bg-black hover:text-white transition"
                    >
                      Add to cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
