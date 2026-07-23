import { Routes, Route } from 'react-router-dom'
import { CartProvider } from './contexts/CartContext'
import StorePage from './pages/StorePage'
import CartPage from './pages/CartPage'
import AdminPage from './pages/AdminPage'

export default function App() {
  return (
    <CartProvider>
      <Routes>
        <Route path="/" element={<StorePage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </CartProvider>
  )
}
