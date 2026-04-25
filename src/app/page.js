"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { useCart } from "./context/CartContext";

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // We only need addToCart here now!
  const { addToCart } = useCart();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  useEffect(() => {
    const fetchCollection = async () => {
      try {
        const response = await fetch(`${API_URL}/api/products`);
        const liveData = await response.json();
        setProducts(liveData);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching vault data:", error);
        setIsLoading(false);
      }
    };
    fetchCollection();
  }, []);

  const filteredProducts =
    selectedCategory === "All"
      ? products
      : products.filter((product) => product.gender === selectedCategory);

  const categories = ["All", "Men", "Women"];

  const handleAddToCart = (product) => {
    addToCart(product);
    toast.success(`${product.name} added to your collection`, {
      style: {
        borderRadius: "15px",
        background: "#000",
        color: "#fff",
        fontSize: "14px",
        fontWeight: "bold",
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 relative overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="bg-gray-950 text-white py-36 relative overflow-hidden z-0">
        <div className="absolute inset-0 bg-gray-900 opacity-60 z-0"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-5xl md:text-7xl font-black mb-10 tracking-tighter leading-[1.05] text-white shadow-2xl">
            Elevate Your Everyday. Effortlessly.
          </h2>
          <p className="text-xl text-gray-300 mb-14 max-w-3xl mx-auto font-medium">
            Discover a curated collection of premium quality, minimalist designs
            engineered for modern life and enduring, clean style.
          </p>
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-10 rounded-full transition-all duration-300 hover:scale-110 shadow-lg hover:shadow-xl">
            Shop the Collection
          </button>
        </div>
      </section>

      {/* PRODUCT GRID */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full relative z-0">
        <div className="border-b border-gray-200 mb-10 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <h3 className="text-3xl font-extrabold text-gray-950 tracking-tight">
            Trending Now
          </h3>
          <div className="flex space-x-2.5 bg-white p-1 rounded-full shadow-inner border border-gray-200">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`py-2.5 px-6 rounded-full font-semibold transition-colors duration-300 text-sm ${
                  selectedCategory === category
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-16">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white group rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 ease-out border border-transparent hover:border-gray-100"
              >
                <div className="relative h-[26rem] w-full overflow-hidden bg-gray-100">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="object-cover w-full h-full group-hover:scale-110 group-hover:grayscale-[20%] transition-transform duration-700 ease-in-out"
                  />
                  <div className="absolute inset-0 bg-gray-900 opacity-0 group-hover:opacity-10 transition-opacity duration-500"></div>
                </div>
                <div className="p-7">
                  <p className="text-xs text-blue-600 uppercase tracking-widest font-bold mb-1.5">
                    {product.category}
                  </p>
                  <h4 className="text-xl font-semibold text-gray-950 mb-3 truncate group-hover:text-blue-600 transition-colors">
                    {product.name}
                  </h4>
                  <div className="flex items-center justify-between mb-5">
                    <p className="text-gray-950 font-black text-2xl tracking-tighter">
                      ₹{product.price.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full bg-gray-950 border-2 border-transparent text-white font-semibold py-3 rounded-2xl transition-all duration-300 group-hover:border-blue-600 hover:scale-[102%] shadow-sm hover:shadow-md"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-gray-100 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center text-gray-600 text-sm gap-4">
          <p className="font-medium tracking-tight">
            &copy; {new Date().getFullYear()} DS Clothing Company. All rights
            reserved.
          </p>
          <p className="font-semibold text-blue-600">
            Built by Dravish{" "}
            <span className="text-gray-400 font-normal">| Dahanu, IN</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
