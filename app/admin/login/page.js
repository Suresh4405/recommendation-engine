"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      setError("That password's incorrect. Try again.");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-5">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-card border border-line bg-white p-8"
      >
        <h1 className="mb-1 font-display text-xl font-700 text-ink">
          Admin access
        </h1>
        <p className="mb-6 text-sm text-muted">
          Enter the admin password to manage products.
        </p>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="mb-3 w-full rounded-lg border border-line px-4 py-2 text-sm outline-none focus:border-accent"
          autoFocus
        />

        {error && <p className="mb-3 text-sm text-coral">{error}</p>}

        <button
          type="submit"
          className="w-full rounded-full bg-ink py-2.5 font-500 text-white transition-opacity hover:opacity-90"
        >
          Sign in
        </button>
      </form>
    </div>
  );
}
