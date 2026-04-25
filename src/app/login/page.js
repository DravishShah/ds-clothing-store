"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (data.success) {
      localStorage.setItem("adminToken", data.token); // Save the actual cryptographic token
      toast.success("Welcome back, Dravish");
      router.push("/admin");
    } else {
      toast.error("Access Denied");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <form
        onSubmit={handleLogin}
        className="bg-white p-12 rounded-[40px] shadow-2xl w-full max-w-md"
      >
        <h1 className="text-3xl font-black mb-8 tracking-tighter text-center">
          DS <span className="text-blue-600">COMMAND</span>
        </h1>
        <div className="space-y-6">
          <input
            type="email"
            placeholder="Email"
            className="w-full p-4 border rounded-2xl outline-none focus:border-blue-600"
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full p-4 border rounded-2xl outline-none focus:border-blue-600"
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="w-full bg-gray-950 text-white font-bold py-4 rounded-2xl hover:bg-blue-600 transition-colors shadow-lg">
            Enter Dashboard
          </button>
        </div>
      </form>
    </div>
  );
}
