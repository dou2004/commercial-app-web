"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"

function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true)
        // Mock categories data - replace with actual API call
        const mockCategories = [
          {
            id: 1,
            name: "Electronics",
            description: "Latest gadgets and electronic devices",
            image: "/placeholder.svg?height=200&width=300",
            productCount: 45,
          },
          {
            id: 2,
            name: "Fashion",
            description: "Trendy clothing and accessories",
            image: "/placeholder.svg?height=200&width=300",
            productCount: 78,
          },
          {
            id: 3,
            name: "Home & Garden",
            description: "Everything for your home and garden",
            image: "/placeholder.svg?height=200&width=300",
            productCount: 32,
          },
          {
            id: 4,
            name: "Sports & Fitness",
            description: "Sports equipment and fitness gear",
            image: "/placeholder.svg?height=200&width=300",
            productCount: 56,
          },
          {
            id: 5,
            name: "Books & Media",
            description: "Books, movies, and digital content",
            image: "/placeholder.svg?height=200&width=300",
            productCount: 89,
          },
          {
            id: 6,
            name: "Health & Beauty",
            description: "Personal care and beauty products",
            image: "/placeholder.svg?height=200&width=300",
            productCount: 67,
          },
        ]

        setTimeout(() => {
          setCategories(mockCategories)
          setLoading(false)
        }, 500)
      } catch (err) {
        setError("Failed to load categories. Please try again.")
        setLoading(false)
      }
    }

    fetchCategories()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading categories...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Oops! Something went wrong</h2>
          <p className="text-slate-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Shop by Category</h1>
          <p className="text-xl text-emerald-100 max-w-2xl mx-auto">
            Discover our wide range of products organized by category. Find exactly what you're looking for.
          </p>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/products?category=${category.id}`}
              className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden transform hover:-translate-y-1"
            >
              <div className="aspect-w-16 aspect-h-9 overflow-hidden">
                <img
                  src={category.image || "/placeholder.svg"}
                  alt={category.name}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">
                    {category.name}
                  </h3>
                  <span className="text-sm text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                    {category.productCount} items
                  </span>
                </div>
                <p className="text-slate-600 mb-4">{category.description}</p>
                <div className="flex items-center text-emerald-600 font-medium group-hover:text-emerald-700">
                  <span>Explore Category</span>
                  <svg
                    className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-white py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-slate-800 mb-4">Can't find what you're looking for?</h2>
          <p className="text-slate-600 mb-8">
            Browse all our products or use our search feature to find exactly what you need.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/products"
              className="px-8 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
            >
              View All Products
            </Link>
            <Link
              to="/search"
              className="px-8 py-3 border-2 border-emerald-600 text-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors font-medium"
            >
              Advanced Search
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Categories