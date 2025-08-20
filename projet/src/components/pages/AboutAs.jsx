"use client"

import { AuthProvider } from "../context/AuthContext"
import Sidebar from "../Navbar"

export default function AboutPage() {
  return (
    <AuthProvider>
      <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Sidebar />
        <main className="flex-1 ml-64 p-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h1 className="text-4xl font-bold text-gray-900 mb-6">
                About <span className="text-blue-600">ShopHub</span>
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                We're passionate about bringing you the best shopping experience with quality products, exceptional
                service, and innovative technology that makes online shopping simple and enjoyable.
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-8 mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    Founded in 2020, ShopHub started with a simple mission: to make online shopping more accessible,
                    reliable, and enjoyable for everyone. What began as a small team of passionate entrepreneurs has
                    grown into a trusted e-commerce platform serving thousands of customers worldwide.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    We believe that great products and exceptional customer service should be the foundation of every
                    business. That's why we carefully curate our product selection and work tirelessly to ensure every
                    customer has an outstanding experience.
                  </p>
                </div>
                <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl p-8 text-center">
                  <div className="text-4xl font-bold text-blue-600 mb-2">10,000+</div>
                  <div className="text-gray-600 mb-4">Happy Customers</div>
                  <div className="text-4xl font-bold text-purple-600 mb-2">5,000+</div>
                  <div className="text-gray-600 mb-4">Products Available</div>
                  <div className="text-4xl font-bold text-blue-600 mb-2">99.9%</div>
                  <div className="text-gray-600">Customer Satisfaction</div>
                </div>
              </div>
            </div>

            <div className="mb-12">
              <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Our Values</h2>
              <div className="grid md:grid-cols-3 gap-8">
                <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Quality First</h3>
                  <p className="text-gray-600">
                    We carefully select every product to ensure it meets our high standards for quality and value.
                  </p>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Customer Focus</h3>
                  <p className="text-gray-600">
                    Our customers are at the heart of everything we do. Your satisfaction is our top priority.
                  </p>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Innovation</h3>
                  <p className="text-gray-600">
                    We continuously improve our platform and services to provide the best shopping experience.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-8 mb-12">
              <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Meet Our Team</h2>
              <div className="grid md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white text-2xl font-bold">JS</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">John Smith</h3>
                  <p className="text-blue-600 font-medium mb-2">CEO & Founder</p>
                  <p className="text-gray-600 text-sm">
                    Passionate about e-commerce innovation and customer experience.
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white text-2xl font-bold">MJ</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Maria Johnson</h3>
                  <p className="text-purple-600 font-medium mb-2">Head of Operations</p>
                  <p className="text-gray-600 text-sm">Ensures smooth operations and exceptional customer service.</p>
                </div>

                <div className="text-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white text-2xl font-bold">DL</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">David Lee</h3>
                  <p className="text-green-600 font-medium mb-2">Tech Lead</p>
                  <p className="text-gray-600 text-sm">Builds and maintains our cutting-edge e-commerce platform.</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-center text-white">
              <h2 className="text-3xl font-bold mb-4">Ready to Start Shopping?</h2>
              <p className="text-xl mb-6 opacity-90">
                Join thousands of satisfied customers and discover amazing products today.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                  Browse Products
                </button>
                <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors">
                  Contact Us
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </AuthProvider>
  )
}
