"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

export default function Navbar() {
  const router = useRouter();
  const {
    cart,
    cartCount,
    cartTotal,
    removeFromCart,
    clearCart,
    isCartOpen,
    setIsCartOpen,
  } = useCart();

  const [isMounted, setIsMounted] = useState(false);
  const [isCheckoutView, setIsCheckoutView] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [customerDetails, setCustomerDetails] = useState({
    name: "",
    email: "",
    address: "",
  });
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  // 1. Setup & Hydration Fix
  useEffect(() => {
    setIsMounted(true);
    const data = localStorage.getItem("customerData");
    if (data) {
      const parsedData = JSON.parse(data);
      setCustomerDetails((prev) => ({
        ...prev,
        name: parsedData.name,
        email: parsedData.email,
      }));
    }
  }, []);

  // 2. Dynamic Guest/Member Logic
  const getCustomer = () => {
    if (typeof window !== "undefined") {
      const data = localStorage.getItem("customerData");
      return data ? JSON.parse(data) : null;
    }
    return null;
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const customer = getCustomer();

    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerDetails.name,
          email: customerDetails.email,
          totalAmount: cartTotal,
          customerId: customer?.id || null,
        }),
      });

      if (response.ok) {
        toast.success(`Order Placed Successfully!`, {
          style: { background: "#000", color: "#fff", borderRadius: "15px" },
        });
        clearCart();
        setIsCartOpen(false);
        setIsCheckoutView(false);
        setCustomerDetails({ ...customerDetails, address: "" });
      } else {
        toast.error("Order failed. Please try again.");
      }
    } catch (error) {
      toast.error("Connection error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/">
            <h1 className="text-2xl font-black text-gray-950 tracking-tighter cursor-pointer">
              DS <span className="text-blue-600">Clothing</span>
            </h1>
          </Link>

          {/* Navigation links */}
          <nav className="hidden md:flex space-x-8 items-center">
            <Link
              href="/"
              className="text-gray-600 hover:text-blue-600 font-bold text-sm transition-colors"
            >
              Collection
            </Link>
            <Link
              href={
                isMounted && localStorage.getItem("customerToken")
                  ? "/profile"
                  : "/auth"
              }
              className="text-gray-600 hover:text-blue-600 font-bold text-sm transition-colors"
            >
              {isMounted && localStorage.getItem("customerToken")
                ? "My Account"
                : "Sign In"}
            </Link>
          </nav>

          {/* Cart Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center space-x-3 text-gray-950 font-bold hover:bg-gray-200 transition-colors bg-gray-100 py-2.5 px-6 rounded-full"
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
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            <span className="text-sm">Cart ({cartCount})</span>
          </button>
        </div>
      </header>

      {/* ========================================= */}
      {/* GLOBAL CART DRAWER                        */}
      {/* ========================================= */}
      {isCartOpen && (
        <div
          className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 transition-opacity"
          onClick={() => setIsCartOpen(false)}
        ></div>
      )}

      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[450px] bg-white z-50 shadow-2xl transform transition-transform duration-500 ease-in-out flex flex-col ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {!isCheckoutView ? (
          /* --- VIEW A: CART --- */
          <>
            <div className="flex items-center justify-between p-8 border-b border-gray-100">
              <h2 className="text-2xl font-black text-gray-950 tracking-tight">
                Your Cart
              </h2>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 text-gray-400 hover:bg-gray-100 rounded-full"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="flex-grow overflow-y-auto p-8 space-y-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                  <p className="font-bold text-xl">Bag is empty</p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="text-blue-600 font-bold underline"
                  >
                    Go Shopping
                  </button>
                </div>
              ) : (
                cart.map((item, index) => (
                  <div
                    key={index}
                    className="flex gap-6 border-b border-gray-50 pb-6"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-28 w-24 object-cover rounded-2xl bg-gray-50 shadow-sm"
                    />
                    <div className="flex flex-col justify-between flex-grow">
                      <div>
                        <h4 className="text-gray-950 font-bold">{item.name}</h4>
                        <p className="text-gray-400 text-xs mt-1 uppercase tracking-widest">
                          {item.category}
                        </p>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="font-black text-gray-950 text-lg">
                          ₹{item.price.toLocaleString("en-IN")}
                        </p>
                        <button
                          onClick={() => removeFromCart(index)}
                          className="text-xs font-bold text-red-500 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-8 border-t border-gray-100 bg-gray-50">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-gray-500 font-bold">Subtotal</span>
                  <span className="text-3xl font-black text-gray-950 tracking-tighter">
                    ₹{cartTotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <button
                  onClick={() => setIsCheckoutView(true)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-blue-600/20 text-lg"
                >
                  Checkout Now
                </button>
              </div>
            )}
          </>
        ) : (
          /* --- VIEW B: CHECKOUT --- */
          <div className="flex flex-col h-full bg-white">
            <div className="flex items-center gap-4 p-8 border-b border-gray-100">
              <button
                onClick={() => setIsCheckoutView(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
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
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
              </button>
              <h2 className="text-2xl font-black text-gray-950 tracking-tight">
                Details
              </h2>
            </div>

            <form
              onSubmit={handleCheckoutSubmit}
              className="flex-grow flex flex-col justify-between"
            >
              <div className="p-8 space-y-8">
                {getCustomer() ? (
                  <div className="bg-blue-50 p-5 rounded-2xl border border-blue-100 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest font-black text-blue-600 mb-1">
                        Member Account
                      </p>
                      <p className="font-bold text-gray-900">
                        {getCustomer().name}
                      </p>
                    </div>
                    <div className="h-10 w-10 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-black">
                      {getCustomer().name.charAt(0)}
                    </div>
                  </div>
                ) : (
                  <>
                    <input
                      type="text"
                      required
                      value={customerDetails.name}
                      onChange={(e) =>
                        setCustomerDetails({
                          ...customerDetails,
                          name: e.target.value,
                        })
                      }
                      className="w-full p-5 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-bold"
                      placeholder="Full Name"
                    />
                    <input
                      type="email"
                      required
                      value={customerDetails.email}
                      onChange={(e) =>
                        setCustomerDetails({
                          ...customerDetails,
                          email: e.target.value,
                        })
                      }
                      className="w-full p-5 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-bold"
                      placeholder="Email Address"
                    />
                  </>
                )}
                <textarea
                  required
                  rows="4"
                  value={customerDetails.address}
                  onChange={(e) =>
                    setCustomerDetails({
                      ...customerDetails,
                      address: e.target.value,
                    })
                  }
                  className="w-full p-5 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none resize-none font-bold"
                  placeholder="Shipping Address"
                ></textarea>
              </div>

              <div className="p-8 border-t border-gray-100 bg-gray-50">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gray-950 text-white font-black py-5 rounded-2xl transition-all shadow-xl text-lg disabled:bg-gray-400"
                >
                  {isSubmitting
                    ? "Processing..."
                    : `Confirm Order • ₹${cartTotal.toLocaleString("en-IN")}`}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </>
  );
}
