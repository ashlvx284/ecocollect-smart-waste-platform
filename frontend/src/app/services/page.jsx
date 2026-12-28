"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Recycle } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function ServicesPage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    apiFetch("/api/categories").then(setCategories).catch(() => setCategories([]));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900">Our Services</h1>
        <p className="mt-2 text-gray-600 max-w-2xl mx-auto">
          Doorstep collection, transparent per-kg pricing, and responsible recycling across all active waste categories.
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-white p-12 text-center text-gray-500">
          Services will appear here once Admin adds active waste categories.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div key={cat._id} className="rounded-2xl border bg-white p-6 shadow-sm flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Recycle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-900">{cat.name} Collection</h3>
                  <p className="text-xs font-semibold text-emerald-600">৳{cat.pricePerKg} per kg</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 flex-1 mb-5">{cat.description}</p>
              <Link
                href="/dashboard/request-pickup"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Request Pickup <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}