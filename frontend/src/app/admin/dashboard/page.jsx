
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

export default function AdminDashboard() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [catForm, setCatForm] = useState({ name: "", description: "", image: "", pricePerKg: 20 });
  const [areaForm, setAreaForm] = useState({ name: "", city: "Dhaka", description: "" });

  const loadAll = () => {
    apiFetch("/api/admin/stats").then(setStats).catch(() => {});
    apiFetch("/api/requests").then(setRequests).catch(() => {});
  };

  useEffect(() => {
    if (!isPending && (!session?.user || session.user.role !== "ADMIN")) {
      router.push("/login");
    } else if (session?.user) {
      loadAll();
    }
  }, [session, isPending, router]);

  const addCategory = async (e) => {
    e.preventDefault();
    try {
      await apiFetch("/api/categories", { method: "POST", body: JSON.stringify(catForm) });
      setCatForm({ name: "", description: "", image: "", pricePerKg: 20 });
      alert("Category added!");
    } catch (err) {
      alert(err.message);
    }
  };

  const addArea = async (e) => {
    e.preventDefault();
    try {
      await apiFetch("/api/areas", { method: "POST", body: JSON.stringify(areaForm) });
      setAreaForm({ name: "", city: "Dhaka", description: "" });
      alert("Service area added!");
    } catch (err) {
      alert(err.message);
    }
  };

  const handleApprove = async (id) => {
    const operatorId = prompt("Enter Operator User ID:");
    const operatorName = prompt("Enter Operator Name:", "Demo Operator");
    if (!operatorId) return;
    try {
      await apiFetch(`/api/requests/${id}/approve`, {
        method: "PATCH",
        body: JSON.stringify({ operatorId, operatorName }),
      });
      loadAll();
    } catch (e) {
      alert(e.message);
    }
  };

  if (isPending) return <div className="p-10 text-center">Loading admin dashboard...</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-xs text-gray-500">Total Requests</p>
          <p className="text-2xl font-bold text-gray-900">{requests.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-xs text-gray-500">Total Revenue</p>
          <p className="text-2xl font-bold text-emerald-700">৳{stats?.totalRevenue || 0}</p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-xs text-gray-500">Paid Transactions</p>
          <p className="text-2xl font-bold text-gray-900">{stats?.paidTransactions || 0}</p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-xs text-gray-500">Pending Approval</p>
          <p className="text-2xl font-bold text-amber-600">{requests.filter((r) => r.status === "REQUESTED").length}</p>
        </div>
      </div>

      {/* Chart */}
      {stats?.wasteStats?.length > 0 && (
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold mb-4">Collected vs Recycled Waste by Category (kg)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.wasteStats}>
                <XAxis dataKey="_id" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="totalCollected" fill="#059669" name="Collected (kg)" />
                <Bar dataKey="totalRecycled" fill="#34d399" name="Recycled (kg)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Quick Create Category & Area */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={addCategory} className="rounded-2xl border bg-white p-6 shadow-sm space-y-3">
          <h2 className="font-bold text-lg">Add Waste Category</h2>
          <input required placeholder="Name (e.g., Plastic)" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
          <input required placeholder="Image URL" value={catForm.image} onChange={(e) => setCatForm({ ...catForm, image: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
          <input required placeholder="Description" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
          <input required type="number" placeholder="Price per kg" value={catForm.pricePerKg} onChange={(e) => setCatForm({ ...catForm, pricePerKg: Number(e.target.value) })} className="w-full rounded-lg border px-3 py-2 text-sm" />
          <button type="submit" className="w-full rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white">Create Category</button>
        </form>

        <form onSubmit={addArea} className="rounded-2xl border bg-white p-6 shadow-sm space-y-3">
          <h2 className="font-bold text-lg">Add Service Area</h2>
          <input required placeholder="Area Name (e.g., Dhanmondi)" value={areaForm.name} onChange={(e) => setAreaForm({ ...areaForm, name: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
          <input required placeholder="City" value={areaForm.city} onChange={(e) => setAreaForm({ ...areaForm, city: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
          <input placeholder="Short description" value={areaForm.description} onChange={(e) => setAreaForm({ ...areaForm, description: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
          <button type="submit" className="w-full rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white">Create Area</button>
        </form>
      </div>

      {/* Manage Requests */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm overflow-x-auto">
        <h2 className="text-lg font-bold mb-4">All Collection Requests</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-gray-500">
              <th className="py-2 pr-4">Request #</th>
              <th className="py-2 pr-4">Customer</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4">Payment</th>
              <th className="py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r._id} className="border-b last:border-0">
                <td className="py-3 pr-4 font-medium">{r.requestNumber}</td>
                <td className="py-3 pr-4">{r.customerName}</td>
                <td className="py-3 pr-4">{r.status}</td>
                <td className="py-3 pr-4">{r.paymentStatus}</td>
                <td className="py-3">
                  {r.status === "REQUESTED" && (
                    <button onClick={() => handleApprove(r._id)} className="rounded bg-emerald-600 px-3 py-1 text-xs text-white">
                      Approve & Assign
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}