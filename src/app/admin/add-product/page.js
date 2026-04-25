"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
// Assuming you have react-hot-toast installed. If not, just use console.log or alert for now.
import { toast } from "react-hot-toast";

export default function AddProductPage() {
  const router = useRouter();

  // 1. State for the text fields
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    category: "Shirts",
    gender: "Men",
    description: "",
  });

  // 2. State for the actual image file
  const [imageFile, setImageFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Security Check: Kick out non-admins
  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      router.push("/login");
    }
  }, [router]);

  // Handle standard text inputs
  const handleTextChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle the file input
  const handleFileChange = (e) => {
    // e.target.files is an array of all uploaded files. We just want the first one.
    setImageFile(e.target.files[0]);
  };

  // The main submit function
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!imageFile) {
      toast.error("Please select an image!");
      return;
    }

    setIsLoading(true);
    const token = localStorage.getItem("adminToken");

    // 3. THE MAGIC ENVELOPE: FormData
    // We cannot send JSON. We must append everything to this special object.
    const submitData = new FormData();
    submitData.append("name", formData.name);
    submitData.append("price", formData.price);
    submitData.append("category", formData.category);
    submitData.append("gender", formData.gender); // NEW: Attach gender to the envelope
    submitData.append("description", formData.description);
    submitData.append("image", imageFile);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    try {
      const response = await fetch(`${API_URL}/api/products`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          // CRITICAL NODE.JS SECRET: NEVER set "Content-Type" manually when sending FormData.
          // The browser automatically sets it to "multipart/form-data" and generates a special boundary code.
        },
        body: submitData, // Send the envelope
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Product added to the store!");
        router.push("/admin"); // Kick them back to the dashboard on success
      } else {
        toast.error(data.message || "Upload failed.");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Server error. Check console.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Add New Product</h1>
          <Link
            href="/admin"
            className="text-sm font-medium text-gray-500 hover:text-black transition-colors"
          >
            &larr; Back to Dashboard
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Product Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Name
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleTextChange}
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-black outline-none"
              placeholder="e.g. Oxford Cotton Blazer"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price (₹)
              </label>
              <input
                type="number"
                name="price"
                required
                min="0"
                value={formData.price}
                onChange={handleTextChange}
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-black outline-none"
                placeholder="2999"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleTextChange}
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-black outline-none bg-white"
              >
                <option value="Shirts">Shirts</option>
                <option value="Trousers">Trousers</option>
                <option value="Blazers">Blazers</option>
                <option value="Accessories">Accessories</option>
              </select>
            </div>

            {/* NEW: Gender */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gender
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleTextChange}
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-black outline-none bg-white"
              >
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Unisex">Unisex</option>
                <option value="Kids">Kids</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              required
              rows="4"
              value={formData.description}
              onChange={handleTextChange}
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-black outline-none resize-none"
              placeholder="Describe the fabric, fit, and style..."
            ></textarea>
          </div>

          {/* IMAGE UPLOAD */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Image
            </label>
            <input
              type="file"
              accept="image/*"
              required
              onChange={handleFileChange}
              className="w-full p-3 border border-gray-300 rounded-xl file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-50 file:text-black hover:file:bg-gray-100 cursor-pointer"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-black text-white p-4 rounded-xl font-bold hover:bg-gray-800 transition-colors disabled:bg-gray-400"
          >
            {isLoading ? "Uploading to Cloud..." : "Publish Product"}
          </button>
        </form>
      </div>
    </div>
  );
}
