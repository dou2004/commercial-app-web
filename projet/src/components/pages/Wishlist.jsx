import { useState, useEffect } from "react"

function Wishlist() {
  const [wishlist, setWishlist] = useState([])

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("wishlist")) || []
    setWishlist(stored)
  }, [])

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6">My Wishlist ❤️</h1>
      {wishlist.length === 0 ? (
        <p>No items in wishlist yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((product) => (
            <div key={product.id} className="bg-white shadow rounded-lg p-4">
              <img
                src={`http://localhost:5000${product.image_url}`}
                alt={product.name}
                className="w-full h-40 object-cover rounded"
              />
              <h2 className="mt-2 font-semibold">{product.name}</h2>
              <p className="text-blue-600 font-bold">{product.price} TND</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Wishlist
