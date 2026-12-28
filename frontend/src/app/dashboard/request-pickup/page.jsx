"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

export default function RequestPickupPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [selected, setSelected] = useState({});
  const [form, setForm] = useState({
    area: "",
    pickupAddress: "",
    preferredDate: "",
    preferredTimeSlot: "09:00 AM - 12:00 PM",
    instructions: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch("/api/categories").then(setCategories).catch(() => {});
    apiFetch("/api/areas").then(setAreas).catch(() => {});
  }, []);

  const toggleCategory = (cat) => {
    setSelected((prev) => {
      const copy = { ...prev };
      if (copy[cat._id]) delete copy[cat._id];
      else copy[cat._id] = { category: cat._id, estimatedWeight: 5, pricePerKg: cat.pricePerKg, name: cat.name };
      return copy;
    });
  };

  const estimatedTotal = Object.values(selected).reduce(
    (sum, item) => sum + Number(item.estimatedWeight || 0) * item.pricePerKg,
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const items = Object.values(selected);
    if (items.length === 0) return setError("Please select at least one waste category.");

    setSubmitting(true);
    try {
      await apiFetch("/api/requests", {
        method: "POST",
        body: JSON.stringify({ ...form, items }),
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Request Waste Pickup</h1>
      <p className="text-sm text-gray-500 mb-8">Select waste categories, enter estimated weight, and schedule pickup.</p>

      {error && <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border bg-white p-6 shadow-sm">
        <div>
          <h2 className="font-semibold text-gray-900 mb-3">1. Select Waste Categories</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className={`rounded-xl border p-3 cursor-pointer transition ${
                  selected[cat._id] ? "border-emerald-600 bg-emerald-50" : "hover:bg-gray-50"
                }`}
                onClick={() => toggleCategory(cat)}
              >
                <div className="flex justify-between font-medium text-sm">
                  <span>{cat.name}</span>
                  <span className="text-emerald-700">৳{cat.pricePerKg}/kg</span>
                </div>
                {selected[cat._id] && (
                  <div className="mt-2" onClick={(e) => e.stopPropagation()}>
                    <label className="text-xs text-gray-600">Est. Weight (kg):</label>
                    <input
                      type="number"
                      min="1"
                      step="0.5"
                      value={selected[cat._id].estimatedWeight}
                      onChange={(e) =>
                        setSelected({
                          ...selected,
                          [cat._id]: { ...selected[cat._id], estimatedWeight: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded border px-2 py-1 text-sm bg-white"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Service Area</label>
            <select
              required
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
              className="w-full rounded-lg border px-3 py-2 text-sm bg-white"
            >
              <option value="">Select Area</option>
              {areas.map((a) => (
                <option key={a._id} value={a._id}>{a.name} ({a.city})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Preferred Date</label>
            <input
              type="date"
              required
              value={form.preferredDate}
              onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Pickup Address</label>
          <input
            type="text"
            required
            value={form.pickupAddress}
            onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })}
            placeholder="House, Road, Block"
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
        </div>

        <div className="rounded-xl bg-emerald-50 p-4 flex items-center justify-between">
          <span className="text-sm font-medium text-emerald-900">Estimated Collection Fee:</span>
          <span className="text-xl font-bold text-emerald-700">৳{estimatedTotal.toFixed(2)}</span>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Collection Request"}
        </button>
      </form>
    </div>
  );
}