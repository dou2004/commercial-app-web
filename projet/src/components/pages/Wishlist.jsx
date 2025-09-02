import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { toast } from "react-toastify";
import axios from "axios";

function Wishlist() {
  const { token, wishlistCount, refreshWishlistCount } = useAuth();
  const [wishlist, setWishlist] = useState({ product_id: [], products: [] });

  // Load wishlist from backend
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/wishlist", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setWishlist(res.data); // Expecting { product_id: [], products: [] }
      } catch (err) {
        console.error("❌ Failed to fetch wishlist", err.response?.data || err.message);
        toast.error("Failed to load wishlist");
      }
    };

    if (token) fetchWishlist();
  }, [token]);

  // Remove item from wishlist
  const handleRemove = async (product_id) => {
    try {
      await axios.delete(`http://localhost:5000/api/wishlist/${product_id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      // Update state locally
      setWishlist((prev) => ({
        ...prev,
        product_id: prev.product_id.filter((id) => id !== parseInt(product_id)),
        products: prev.products.filter((product) => product.id !== product_id),
      }));
      refreshWishlistCount();
      toast.success("Removed from wishlist");
    } catch (err) {
      console.error("❌ Failed to remove item", err.response?.data || err.message);
      toast.error("Failed to remove item");
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6">My Wishlist ❤️ ({wishlistCount})</h1>
      {wishlist.products.length === 0 ? (
        <p>No items in wishlist yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden group"
            >
              {/* Product image */}
              <div className="w-full h-64 overflow-hidden rounded-t-xl">
                <img
                  src={`http://localhost:5000${product.image_url}`}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              {/* Product info */}
              <div className="p-4">
                <h3 className="font-semibold text-gray-800 mb-2 truncate">{product.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-blue-600 font-bold">{product.price} TND</span>
                  <button
                    className="text-red-500 hover:text-red-600 transition"
                    onClick={() => handleRemove(product.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;