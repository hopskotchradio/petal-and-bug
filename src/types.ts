export interface Product {
  id: string
  name: string
  description: string | null
  price: number // cents
  image_url: string | null
  available: boolean
  created_at: string
}

export interface CartItem {
  product: Product
  quantity: number
}
