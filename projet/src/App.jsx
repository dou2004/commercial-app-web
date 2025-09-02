import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from "react-router-dom"
import { AuthProvider } from "./components/context/AuthContext.jsx"
import Header from "./components/Header.jsx"
import Footer from "./components/Footer.jsx"
import Home from "./components/pages/Home.jsx"
import Login from "./components/pages/Login.jsx"
import Categories from "./components/pages/Categorie.jsx"
import Products from "./components/pages/Products.jsx"
import Orders from "./components/pages/Orders.jsx"
import Dashboard from "./components/pages/Dashboard.jsx"
import ProtectedRoute from "./components/ProtectedRoute.jsx"
import Register from "./components/pages/Register.jsx"
import { useState, useEffect } from "react"
import ContactPage from "./components/pages/Contactas.jsx"
import AboutPage from "./components/pages/AboutAs.jsx"
import CategoryProducts from "./components/pages/CategoryProducts.jsx"
import ForgotPassword from "./components/pages/ForgotPassword.jsx"
 import Profile from "./components/pages/Profile.jsx"
import { ToastContainer } from "react-toastify"
import Cart from "./components/pages/carts.jsx"
import Wishlist from "./components/pages/Wishlist.jsx"
import Product from "./components/pages/ProductDetails.jsx"

function App() {
  return (
    <AuthProvider>
      <ToastContainer
        position="top-right"
        autoClose={3000} // auto close after 3s
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored" // light, dark, colored
      />
      <Router>
        <div className="min-h-screen flex flex-col bg-slate-50">
          {/* <Header />
          <Navbar/>
          <main className="flex-1"> */}
            <Routes>
            <Route path="/" element={<WebsiteLayout />}>
            <Route index element={<Navigate to="/Home" />} />
              <Route path="/Home" element={<Home />} />
              <Route path="/Register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/categories" element={<Categories />} />
                <Route path="/products/category/:categorie" element={<CategoryProducts />} />
              <Route path="/products" element={<Products />} />
              <Route path="/product/:id" element={<Product />}/>
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
              <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />

              {/* <Route
                path="/Dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              /> */}
              <Route
                path="/orders"
                element={
                  <ProtectedRoute>
                    < Orders/>
                  </ProtectedRoute>
                }
              /></Route>
              
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
            </Routes>
          {/* </main>
          <Footer /> */}
        </div>
      </Router>
    </AuthProvider>
  )
}

function WebsiteLayout(){
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const handleSidebarState = (e) => {
      if (e.type === "mouseenter") setIsSidebarOpen(true);
      if (e.type === "mouseleave") setIsSidebarOpen(false);
    };

    const triggerArea = document.querySelector(".fixed.w-16");
    if (triggerArea) {
      triggerArea.addEventListener("mouseenter", handleSidebarState);
      triggerArea.addEventListener("mouseleave", handleSidebarState);
    }

    return () => {
      if (triggerArea) {
        triggerArea.removeEventListener("mouseenter", handleSidebarState);
        triggerArea.removeEventListener("mouseleave", handleSidebarState);
      }
    };
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-50">
      
      <div
        className="flex-1 flex flex-col transition-all duration-300"
      >
        <Header />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default App