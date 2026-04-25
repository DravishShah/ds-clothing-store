"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newP, setNewP] = useState({
    name: "",
    price: "",
    category: "",
    gender: "Men",
    image: "",
    description: "",
  });
  const router = useRouter(); // Make sure to import useRouter from next/navigation
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchDashboardData = async () => {
      try {
        // 1. Fetch Orders (Secure)
        const ordersRes = await fetch(`${API_URL}/api/orders`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (ordersRes.status === 401 || ordersRes.status === 403) {
          localStorage.removeItem("adminToken");
          router.push("/login");
          return;
        }

        const ordersData = await ordersRes.json();
        setOrders(ordersData);

        // 2. Fetch Products (Public)
        const productsRes = await fetch(`${API_URL}/api/products`);
        const productsData = await productsRes.json();
        setProducts(productsData);

        setIsLoading(false);
      } catch (error) {
        console.error("Dashboard error:", error);
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [router]); // The router dependency ensures Next.js routing works smoothly

  // Calculate Business Metrics
  const totalRevenue = orders.reduce(
    (sum, order) => sum + order.totalAmount,
    0
  );
  const totalOrders = orders.length;

  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-gray-950 text-white hidden lg:flex flex-col p-6">
        <h1 className="text-2xl font-black tracking-tighter mb-10">
          DS <span className="text-blue-500">ADMIN</span>
        </h1>
        <nav className="space-y-4">
          <div className="bg-blue-600 p-3 rounded-xl font-bold">Dashboard</div>
          <div className="text-gray-400 p-3 hover:text-white cursor-not-allowed">
            Inventory
          </div>
          <div className="text-gray-400 p-3 hover:text-white cursor-not-allowed">
            Customers
          </div>
          <div>
            <Link
              href="/admin/add-product"
              className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              + Add Product
            </Link>
          </div>
          <Link
            href="/"
            className="block text-gray-400 p-3 hover:text-white border-t border-gray-800 mt-10"
          >
            ← Back to Store
          </Link>

          {/* Logout Button */}
          <button
            onClick={() => {
              localStorage.removeItem("adminToken"); // Destroy the security key
              router.push("/login"); // Kick back to login screen
            }}
            className="w-full text-left text-red-400 p-3 hover:text-red-300 hover:bg-red-950/30 rounded-xl transition-all mt-4 flex items-center gap-2 font-bold"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            Logout
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 md:p-12 overflow-y-auto">
        <header className="mb-10 flex justify-between items-center">
          <h2 className="text-4xl font-black text-gray-950 tracking-tight">
            Executive Overview
          </h2>
          <div className="text-sm font-bold text-gray-400 uppercase tracking-widest">
            Logged in as Dravish
          </div>
        </header>

        {/* INVENTORY SECTION */}
        <div className="mt-12 mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Current Inventory</h2>
            {/* If you didn't add this button yet, here it is! */}
            <Link
              href="/admin/add-product"
              className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition"
            >
              + Add Product
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center text-gray-500">
              No products found. Start adding some stock!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all"
                >
                  {/* Next.js standard img tag is fine here for external Cloudinary URLs */}
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-64 object-cover"
                  />
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-gray-900 truncate pr-2">
                        {product.name}
                      </h3>
                      <p className="font-semibold text-black">
                        ₹{product.price}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md">
                        {product.category}
                      </span>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md">
                        {product.gender}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <p className="text-gray-500 font-bold text-xs uppercase tracking-widest mb-2">
              Total Revenue
            </p>
            <p className="text-4xl font-black text-gray-950">
              ₹{totalRevenue.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <p className="text-gray-500 font-bold text-xs uppercase tracking-widest mb-2">
              Total Orders
            </p>
            <p className="text-4xl font-black text-gray-950">{totalOrders}</p>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <p className="text-gray-500 font-bold text-xs uppercase tracking-widest mb-2">
              Average Order
            </p>
            <p className="text-4xl font-black text-gray-950">
              ₹
              {totalOrders > 0
                ? Math.round(totalRevenue / totalOrders).toLocaleString("en-IN")
                : 0}
            </p>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-50 bg-gray-50/50">
            <h3 className="font-bold text-gray-950">Recent Transactions</h3>
          </div>
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-400 text-xs uppercase tracking-widest border-b border-gray-50">
                <th className="p-6">Order ID</th>
                <th className="p-6">Customer</th>
                <th className="p-6">Amount</th>
                <th className="p-6">Status</th>
                <th className="p-6">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="p-6 font-mono text-blue-600">#00{order.id}</td>
                  <td className="p-6">
                    <p className="font-bold text-gray-950">
                      {order.customerName}
                    </p>
                    <p className="text-xs text-gray-500">{order.email}</p>
                  </td>
                  <td className="p-6 font-black text-gray-950">
                    ₹{order.totalAmount.toLocaleString("en-IN")}
                  </td>
                  <td className="p-6">
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase">
                      {order.status}
                    </span>
                  </td>
                  <td className="p-6 text-gray-500 text-sm">
                    {new Date(order.createdAt).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
