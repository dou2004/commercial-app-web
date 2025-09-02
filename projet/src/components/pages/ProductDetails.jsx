import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext.jsx";
import { ChevronLeft, ChevronRight } from "lucide-react";

function Product() {
  const { id } = useParams();
  const { token, refreshCartCount, refreshWishlistCount } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState(JSON.parse(localStorage.getItem("cart")) || []);
  const [imageIndex,setImageIndex]= useState(0)

  const nextHandle =()=>{
    if (imageIndex===product.image_url.length-1) 
        
        setImageIndex(0)
    else setImageIndex(imageIndex+1)
  }
  const prectHandle =()=>{
    if (imageIndex===0) {
        console.log(product.image_url[product.image_url.length-1])
        setImageIndex(product.image_url.length-1)}
    else {setImageIndex(imageIndex-1)
        console.log(product.image_url[imageIndex-1])
    }
      
  }

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/products/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProduct(res.data);
        setLoading(false);
      } catch (err) {
        console.error("❌ Failed to fetch product", err.response?.data || err.message);
        toast.error("Failed to load product");
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, token]);

  const handleAddToCart = async () => {
    try {
      if (!token) {
        navigate("/login");
        return;
      }

      // Validate quantity against stock
      if (quantity > product.stock) {
        toast.error(`Only ${product.stock} items available in stock`);
        return;
      }

      // Check if the product already exists in the cart
      const existProduct = cartItems.find((item) => item.id === product.id);
      let updatedCart;

      if (existProduct) {
        // Update quantity for existing product
        updatedCart = cartItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        // Add new product with user-selected quantity
        const productAdded = { ...product, quantity };
        updatedCart = [...cartItems, productAdded];
      }

      // Update state and localStorage
      setCartItems(updatedCart);
      localStorage.setItem("cart", JSON.stringify(updatedCart));
      setQuantity(1); // Reset quantity input
      toast.success("Product added to cart!");
      refreshCartCount();
    } catch (err) {
      console.error("Error adding to cart:", err);
      toast.error("Failed to add to cart");
    }
  };

  const handleAddToWishlist = async () => {
    if (!token) {
      toast.error("Please log in to add to wishlist");
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/wishlist",
        { productId: product.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      refreshWishlistCount();
      toast.success("Added to wishlist");
    } catch (err) {
      console.error("❌ Failed to add to wishlist", err.response?.data || err.message);
      toast.error("Failed to add to wishlist");
    }
  };

  if (loading) {
    return <div className="max-w-6xl mx-auto py-8 px-4">Loading...</div>;
  }

  if (!product) {
    return <div className="max-w-6xl mx-auto py-8 px-4">Product not found</div>;
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
<div className="w-full flex items-center justify-center gap-4">
  {/* Previous Button */}
  <button
    onClick={prectHandle}
    className="p-2 rounded-full bg-gray-200 hover:bg-gray-300 shadow-md transition"
  >
    <ChevronLeft size={24} />
  </button>

  {/* Image */}
  <div className="flex justify-center">
    <img
      src={`http://localhost:5000${product.image_url[imageIndex]}`}
      alt={product.name}
      className="w-100 max-w-2xl h-96 object-cover rounded-2xl shadow-lg"
    />
  </div>

  {/* Next Button */}
  <button
    onClick={nextHandle}
    className="p-2 rounded-full bg-gray-200 hover:bg-gray-300 shadow-md transition"
  >
    <ChevronRight size={24} />
  </button>
</div>
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-bold text-gray-800">{product.name}</h1>
          <p className="text-2xl text-blue-600 font-semibold">{product.price} TND</p>
          <p className="text-gray-600">
            {product.description || "No description available."}
          </p>
          <span
                    className={`text-sm px-2 py-1 rounded-full ${
                      product.stock > 10
                        ? "bg-green-100 text-green-800"
                        : product.stock > 0
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {product.stock > 0 ? "In stock" : "Out of stock"}
                  </span>
          <div className="flex items-center gap-4">
            <label htmlFor="quantity" className="text-gray-700">Quantity:</label>
            <input
              type="number"
              id="quantity"
              min="1"
              max={product.stock}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-20 p-2 border rounded"
            />
          </div>
          <div className="flex gap-4">
            <button
              onClick={handleAddToCart}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
            >
              Add to Cart
            </button>
            <button
              onClick={handleAddToWishlist}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
            >
              Add to Wishlist
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Product;