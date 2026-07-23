import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { supabase, getAllProducts, createProduct, updateProduct, deleteProduct, uploadImage, deleteImage } from '../lib/supabase'
import type { Product } from '../types'
import type { Session } from '@supabase/supabase-js'

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)

  // Form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [available, setAvailable] = useState(true)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setSession(session))
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) loadProducts()
  }, [session])

  async function loadProducts() {
    setLoading(true)
    const data = await getAllProducts()
    setProducts(data)
    setLoading(false)
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) alert(error.message)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  function startNew() {
    setEditing(null)
    setName('')
    setDescription('')
    setPrice('')
    setAvailable(true)
    setImageFile(null)
    setImagePreview(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  function startEdit(p: Product) {
    setEditing(p)
    setName(p.name)
    setDescription(p.description || '')
    setPrice((p.price / 100).toFixed(2))
    setAvailable(p.available)
    setImageFile(null)
    setImagePreview(p.image_url)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const priceCents = Math.round(parseFloat(price) * 100)
    if (!name || isNaN(priceCents) || priceCents < 0) {
      alert('Name and valid price required.')
      return
    }

    let imageUrl = editing?.image_url || null
    if (imageFile) {
      // Delete old image if replacing
      if (editing?.image_url) await deleteImage(editing.image_url).catch(() => {})
      imageUrl = await uploadImage(imageFile)
    }

    const payload = {
      name,
      description: description || null,
      price: priceCents,
      available,
      image_url: imageUrl,
    }

    if (editing) {
      await updateProduct(editing.id, payload)
    } else {
      await createProduct(payload)
    }

    startNew()
    loadProducts()
  }

  async function handleDelete(p: Product) {
    if (!confirm(`Delete "${p.name}"?`)) return
    if (p.image_url) await deleteImage(p.image_url).catch(() => {})
    await deleteProduct(p.id)
    if (editing?.id === p.id) startNew()
    loadProducts()
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  // ── Login screen ──────────────────────────────────────────────────
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4">
          <h2 className="text-xl font-semibold">Admin Login</h2>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full px-3 py-2 border rounded"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full px-3 py-2 border rounded"
            required
          />
          <button type="submit" className="w-full px-4 py-2 bg-black text-white rounded hover:bg-gray-800">
            Sign In
          </button>
          <Link to="/" className="block text-center text-sm text-gray-500 hover:underline">← Back to store</Link>
        </form>
      </div>
    )
  }

  // ── Admin dashboard ───────────────────────────────────────────────
  return (
    <div className="min-h-screen p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Admin</h2>
        <div className="flex gap-3">
          <Link to="/" className="px-3 py-1 border rounded text-sm hover:bg-gray-50">View Store</Link>
          <button onClick={handleLogout} className="px-3 py-1 border rounded text-sm hover:bg-gray-50">Logout</button>
        </div>
      </div>

      {/* Product Form */}
      <form onSubmit={handleSave} className="border rounded p-6 mb-8 space-y-4">
        <h3 className="font-medium">{editing ? 'Edit Item' : 'New Item'}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={e => setName(e.target.value)}
            className="px-3 py-2 border rounded"
            required
          />
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Price (USD)"
            value={price}
            onChange={e => setPrice(e.target.value)}
            className="px-3 py-2 border rounded"
            required
          />
        </div>
        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={e => setDescription(e.target.value)}
          className="w-full px-3 py-2 border rounded"
          rows={3}
        />
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={available}
              onChange={e => setAvailable(e.target.checked)}
            />
            Available for sale
          </label>
        </div>
        <div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="px-3 py-1 border rounded text-sm hover:bg-gray-50"
          >
            {imageFile ? 'Change Image' : imagePreview ? 'Replace Image' : 'Upload Image'}
          </button>
          {imagePreview && (
            <img src={imagePreview} alt="Preview" className="mt-2 w-32 h-32 object-cover rounded border" />
          )}
        </div>
        <div className="flex gap-3">
          <button type="submit" className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800">
            {editing ? 'Update' : 'Create'}
          </button>
          {editing && (
            <button type="button" onClick={startNew} className="px-4 py-2 border rounded hover:bg-gray-50">
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Product List */}
      <h3 className="font-medium mb-3">All Items ({products.length})</h3>
      {loading ? (
        <p className="text-gray-500">Loading…</p>
      ) : (
        <div className="space-y-2">
          {products.map(p => (
            <div key={p.id} className={`flex items-center gap-4 border rounded p-3 ${!p.available ? 'opacity-50' : ''}`}>
              <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden shrink-0">
                {p.image_url ? (
                  <img src={p.image_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">—</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{p.name}</p>
                <p className="text-sm text-gray-500">{formatPrice(p.price)} · {p.available ? 'Available' : 'Hidden'}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(p)} className="px-3 py-1 text-sm border rounded hover:bg-gray-50">Edit</button>
                <button onClick={() => handleDelete(p)} className="px-3 py-1 text-sm border rounded text-red-600 hover:bg-red-50">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
