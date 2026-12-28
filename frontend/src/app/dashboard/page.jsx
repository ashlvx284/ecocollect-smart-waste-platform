"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Clock, CheckCircle, Truck, CreditCard, Package } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

export default function CustomerDashboard() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    if (!isPending && !session?.user) router.push("/login");
    if (session?.user) {
      apiFetch("/api/requests").then(setRequests).catch(() => {});
      apiFetch("/api/payments/my").then(setPayments).catch(() => {});
    }
  }, [session, isPending, router]);

  const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalWeight = requests.reduce(
    (sum, r) => sum + r.items.reduce((s, i) => s + (i.actualWeight || 0), 0),
    0
  );

  const stats = [
    { label: "Total Requests", value: requests.length, icon: Package },
    { label: "Pending", value: requests.filter((r) => r.status === "REQUESTED").length, icon: Clock },
    { label: "Scheduled", value: requests.filter((r) => r.status === "SCHEDULED").length, icon: Truck },
    { label: "Completed", value: requests.filter((r) => r.status === "COMPLETED").length, icon: CheckCircle },
    { label: "Waste Collected", value: `${totalWeight} kg`, icon: Package },
    { label: "Total Paid", value: `৳${totalPaid}`, icon: CreditCard },
  ];

  const handlePay = async (requestId) => {
    try {
      await apiFetch("/api/payments/create", {
        method: "POST",
        body: JSON.stringify({ requestId, method: "CARD" }),
      });
      apiFetch("/api/requests").then(setRequests);
      apiFetch("/api/payments/my").then(setPayments);
      alert("Payment verified and completed!");
    } catch (err) {
      alert(err.message);
    }
  };

  if (isPending) return <div className="p-10 text-center">Loading dashboard...</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customer Dashboard</h1>
          <p className="text-sm text-gray-500">Welcome back, {session?.user?.name}</p>
        </div>
        <Link
          href="/dashboard/request-pickup"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" /> Request Pickup
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {stats.map((s, i) => (
          <div key={i} className="rounded-xl border bg-white p-4 shadow-sm">
            <s.icon className="h-5 w-5 text-emerald-600 mb-2" />
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Requests Table */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm overflow-x-auto">
        <h2 className="text-lg font-bold text-gray-900 mb-4">My Collection Requests</h2>
        {requests.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">No requests yet. Click &quot;Request Pickup&quot; to get started!</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="py-2 pr-4">Request #</th>
                <th className="py-2 pr-4">Categories</th>
                <th className="py-2 pr-4">Est. Fee</th>
                <th className="py-2 pr-4">Final Fee</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r._id} className="border-b last:border-0">
                  <td className="py-3 pr-4 font-medium">{r.requestNumber}</td>
                  <td className="py-3 pr-4">{r.items.map((i) => i.categoryName).join(", ")}</td>
                  <td className="py-3 pr-4">৳{r.estimatedFee}</td>
                  <td className="py-3 pr-4">{r.finalFee > 0 ? `৳${r.finalFee}` : "-"}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3">
                    {r.status === "AWAITING_PAYMENT" && (
                      <button
                        onClick={() => handlePay(r._id)}
                        className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Pay Now
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}