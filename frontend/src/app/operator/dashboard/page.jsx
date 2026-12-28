
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Truck, CheckCircle, Clock, Recycle } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

export default function OperatorDashboard() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [requests, setRequests] = useState([]);

  const load = () => apiFetch("/api/requests").then(setRequests).catch(() => {});

  useEffect(() => {
    if (!isPending && (!session?.user || session.user.role !== "OPERATOR")) {
      router.push("/login");
    } else if (session?.user) {
      load();
    }
  }, [session, isPending, router]);

  const handleSchedule = async (id) => {
    const confirmedDate = prompt("Enter confirmed date (YYYY-MM-DD):", new Date().toISOString().split("T")[0]);
    if (!confirmedDate) return;
    try {
      await apiFetch(`/api/requests/${id}/schedule`, {
        method: "PATCH",
        body: JSON.stringify({ confirmedDate, confirmedTimeSlot: "10:00 AM - 01:00 PM" }),
      });
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleCollect = async (req) => {
    const weight = prompt(`Enter actual total weight (kg) for ${req.requestNumber}:`);
    if (!weight) return;
    try {
      await apiFetch(`/api/requests/${req._id}/collect`, {
        method: "PATCH",
        body: JSON.stringify({
          items: req.items.map((i) => ({ itemId: i._id, actualWeight: Number(weight) / req.items.length })),
          collectionNotes: "Collected successfully",
        }),
      });
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleRecycle = async (req) => {
    try {
      for (const item of req.items) {
        const rec = Math.round(item.actualWeight * 0.75 * 100) / 100;
        const nonRec = Math.round((item.actualWeight - rec) * 100) / 100;
        await apiFetch(`/api/requests/${req._id}/recycle`, {
          method: "PATCH",
          body: JSON.stringify({
            itemId: item._id,
            recyclableWeight: rec,
            nonRecyclableWeight: nonRec,
            recyclingCenter: "Dhaka Green Recycling Hub",
            processingNotes: "Sorted and processed",
          }),
        });
      }
      load();
      alert("Recycling recorded and request marked COMPLETED!");
    } catch (e) {
      alert(e.message);
    }
  };

  if (isPending) return <div className="p-10 text-center">Loading operator dashboard...</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Operator Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Assigned", value: requests.length, icon: Truck },
          { label: "Approved", value: requests.filter((r) => r.status === "APPROVED").length, icon: Clock },
          { label: "Scheduled", value: requests.filter((r) => r.status === "SCHEDULED").length, icon: Truck },
          { label: "Completed", value: requests.filter((r) => r.status === "COMPLETED").length, icon: CheckCircle },
        ].map((s, i) => (
          <div key={i} className="rounded-xl border bg-white p-4 shadow-sm">
            <s.icon className="h-5 w-5 text-emerald-600 mb-2" />
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border bg-white p-6 shadow-sm overflow-x-auto">
        <h2 className="text-lg font-bold mb-4">Assigned Collection Requests</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-gray-500">
              <th className="py-2 pr-4">Request #</th>
              <th className="py-2 pr-4">Customer</th>
              <th className="py-2 pr-4">Address</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r._id} className="border-b last:border-0">
                <td className="py-3 pr-4 font-medium">{r.requestNumber}</td>
                <td className="py-3 pr-4">{r.customerName}</td>
                <td className="py-3 pr-4">{r.pickupAddress}</td>
                <td className="py-3 pr-4">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    {r.status}
                  </span>
                </td>
                <td className="py-3 space-x-2">
                  {r.status === "APPROVED" && (
                    <button onClick={() => handleSchedule(r._id)} className="rounded bg-blue-600 px-3 py-1 text-xs text-white">
                      Schedule
                    </button>
                  )}
                  {r.status === "SCHEDULED" && (
                    <button onClick={() => handleCollect(r)} className="rounded bg-amber-600 px-3 py-1 text-xs text-white">
                      Record Weight
                    </button>
                  )}
                  {r.status === "PAID" && (
                    <button onClick={() => handleRecycle(r)} className="rounded bg-emerald-600 px-3 py-1 text-xs text-white inline-flex items-center gap-1">
                      <Recycle className="h-3 w-3" /> Process Recycling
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