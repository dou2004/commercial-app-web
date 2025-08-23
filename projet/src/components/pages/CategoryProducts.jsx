"use client"

import { useState, useEffect } from "react"
import { useParams, Link } from "react-router-dom"
import axios from "axios"

function CategoryProducts() {
  const { categorie } = useParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const res = await axios.get(`http://localhost:5000/api/products/category/${categorie}`)
        setProducts(res.data)
        setLoading(false)
      } catch (err) {
        console.error(err)
        setError("Failed to load products. Please try again.")
        setLoading(false)
      }
    }

    fetchProducts()
  }, [categorie])

  if (loading) return <p className="text-center py-10">Loading products...</p>
  if (error) return <p className="text-center text-red-500 py-10">{error}</p>

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-12 text-center">
        <h1 className="text-3xl font-bold">Products in {categorie}</h1>
        <Link to="/categories" className="mt-4 inline-block px-4 py-2 bg-white text-purple-700 rounded-lg hover:bg-gray-100">
          ← Back to Categories
        </Link>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {products.length === 0 ? (
          <p className="text-center text-slate-600">No products found in this category.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all p-6"
              >
                <img
                  src={`/placeholder.svg?height=200&width=400&query=${encodeURIComponent(product.name)}`}
                  alt={product.name}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
                <h3 className="text-xl font-bold text-slate-800">{product.name}</h3>
                <p className="text-slate-600 mb-2">{product.description}</p>
                <p className="text-blue-600 font-semibold mb-4">{product.price} TND</p>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default CategoryProducts
