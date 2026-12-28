
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function WasteCategoriesPage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    apiFetch("/api/categories").then(setCategories).catch(() => setCategories([]));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900">Waste Categories</h1>
        <p className="mt-2 text-gray-600">Explore accepted waste types, pricing, and examples.</p>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-white p-12 text-center text-gray-500">
          No active waste categories found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div key={cat._id} className="rounded-2xl border bg-white overflow-hidden shadow-sm flex flex-col">
              <img src={cat.image} alt={cat.name} className="h-52 w-full object-cover" />
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xl font-bold text-gray-900">{cat.name}</h2>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    ৳{cat.pricePerKg}/kg
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-4">{cat.description}</p>
                {cat.examples?.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-700 mb-1">Examples:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.examples.map((ex, i) => (
                        <span key={i} className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                          {ex}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <Link
                  href="/dashboard/request-pickup"
                  className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Request Pickup <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}