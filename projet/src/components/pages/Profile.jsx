// "use client"
// import { useState } from "react"

// function Profile() {
//   const [activeTab, setActiveTab] = useState("personal")

//   const renderContent = () => {
//     switch (activeTab) {
//       case "personal":
//         return <div>🔹 Edit Personal Information</div>
//       case "addresses":
//         return <div>🏠 Manage Addresses</div>
//       case "wishlist":
//         return <div>❤️ Wishlist / Favorites</div>
//       case "orders":
//         return <div>📦 My Orders + Tracking</div>
//       case "password":
//         return <div>🔑 Change Password</div>
//       case "notifications":
//         return <div>🔔 Notifications Settings</div>
//       case "logout":
//         return <div>🚪 Logout</div>
//       default:
//         return <div>Select a section</div>
//     }
//   }

//   return (
//     <div className=" min-h-screen bg-gray-100">
//       {/* Sidebar */}
//       <div className="bg-white shadow-md ">
//         <h2 className="text-xl font-bold mb-6">My Profile</h2>
//         <ul className="space-y-3">
//           <li>
//             <button
//               onClick={() => setActiveTab("personal")}
//               className={`block w-full text-left px-4 py-2 rounded-md ${
//                 activeTab === "personal" ? "bg-blue-500 text-white" : "hover:bg-gray-200"
//               }`}
//             >
//               Personal Info
//             </button>
//           </li>
//           <li>
//             <button
//               onClick={() => setActiveTab("addresses")}
//               className={`block w-full text-left px-4 py-2 rounded-md ${
//                 activeTab === "addresses" ? "bg-blue-500 text-white" : "hover:bg-gray-200"
//               }`}
//             >
//               Addresses
//             </button>
//           </li>
//           <li>
//             <button
//               onClick={() => setActiveTab("wishlist")}
//               className={`block w-full text-left px-4 py-2 rounded-md ${
//                 activeTab === "wishlist" ? "bg-blue-500 text-white" : "hover:bg-gray-200"
//               }`}
//             >
//               Wishlist / Favorites
//             </button>
//           </li>
//           <li>
//             <button
//               onClick={() => setActiveTab("orders")}
//               className={`block w-full text-left px-4 py-2 rounded-md ${
//                 activeTab === "orders" ? "bg-blue-500 text-white" : "hover:bg-gray-200"
//               }`}
//             >
//               My Orders
//             </button>
//           </li>
//           <li>
//             <button
//               onClick={() => setActiveTab("password")}
//               className={`block w-full text-left px-4 py-2 rounded-md ${
//                 activeTab === "password" ? "bg-blue-500 text-white" : "hover:bg-gray-200"
//               }`}
//             >
//               Change Password
//             </button>
//           </li>
//           <li>
//             <button
//               onClick={() => setActiveTab("notifications")}
//               className={`block w-full text-left px-4 py-2 rounded-md ${
//                 activeTab === "notifications" ? "bg-blue-500 text-white" : "hover:bg-gray-200"
//               }`}
//             >
//               Notifications
//             </button>
//           </li>
//           <li>
//             <button
//               onClick={() => setActiveTab("logout")}
//               className="block w-full text-left px-4 py-2 rounded-md hover:bg-red-500 hover:text-white"
//             >
//               Logout
//             </button>
//           </li>
//         </ul>
//       </div>

//       {/* Content */}
//       <div className="flex-1 p-6">
//         {renderContent()}
//       </div>
//     </div>
//   )
// }

// export default Profile
