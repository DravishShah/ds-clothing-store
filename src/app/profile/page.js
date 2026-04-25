"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  useEffect(() => {
    const token = localStorage.getItem("customerToken");
    const data = localStorage.getItem("customerData");

    if (!token || !data) {
      router.push("/auth");
      return;
    }

    setCustomer(JSON.parse(data));

    const fetchMyOrders = async () => {
      try {
        const res = await fetch(`${API_URL}/api/orders`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const orderData = await res.json();
        setOrders(orderData);
      } catch (err) {
        console.error("Order fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyOrders();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("customerToken");
    localStorage.removeItem("customerData");
    router.push("/");
  };

  if (!customer) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-4xl font-black text-gray-950 tracking-tight">
              Hello, {customer.name}
            </h1>
            <p className="text-gray-500 font-medium">{customer.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-sm font-bold text-red-500 hover:text-red-700"
          >
            Logout
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold mb-6">Order History</h3>

            {loading ? (
              <p className="text-gray-400">Loading your orders...</p>
            ) : orders.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-400">No orders yet.</p>
                <button
                  onClick={() => router.push("/")}
                  className="mt-4 text-blue-600 font-bold"
                >
                  Start Shopping &rarr;
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100"
                  >
                    <div>
                      <p className="font-bold text-gray-950">
                        Order #{order.id}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-gray-950">
                        ₹{order.totalAmount.toLocaleString("en-IN")}
                      </p>
                      <span className="text-[10px] uppercase tracking-widest font-bold px-2 py-1 bg-blue-100 text-blue-600 rounded-md">
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 h-fit">
            <h3 className="text-xl font-bold mb-4">Account Settings</h3>
            <p className="text-sm text-gray-500 mb-6">
              Members get priority support and early access to drops.
            </p>
            <button className="w-full bg-gray-100 text-gray-950 font-bold py-3 rounded-xl hover:bg-gray-200 transition-all">
              Edit Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
