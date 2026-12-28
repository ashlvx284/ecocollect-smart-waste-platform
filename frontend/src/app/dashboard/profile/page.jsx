"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User, Mail, Phone, Shield } from "lucide-react";
import { useSession } from "@/lib/auth-client";

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login");
    } else if (session?.user) {
      setName(session.user.name || "");
    }
  }, [session, isPending, router]);

  if (isPending) return <div className="p-10 text-center">Loading profile...</div>;

  const user = session?.user;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-2xl border bg-white p-8 shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-2xl font-bold text-white">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
            <p className="text-sm font-medium text-emerald-600">{user?.role || "CUSTOMER"}</p>
          </div>
        </div>

        <div className="space-y-4 border-t pt-6">
          <div className="flex items-center gap-3 text-sm text-gray-700">
            <User className="h-4 w-4 text-emerald-600" />
            <span className="font-medium w-24">Full Name:</span>
            <span>{user?.name}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-700">
            <Mail className="h-4 w-4 text-emerald-600" />
            <span className="font-medium w-24">Email:</span>
            <span>{user?.email}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-700">
            <Phone className="h-4 w-4 text-emerald-600" />
            <span className="font-medium w-24">Phone:</span>
            <span>{user?.phone || "Not provided"}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-700">
            <Shield className="h-4 w-4 text-emerald-600" />
            <span className="font-medium w-24">Role:</span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              {user?.role || "CUSTOMER"}
            </span>
          </div>
        </div>

        {message && <p className="mt-4 text-sm text-emerald-600">{message}</p>}
      </div>
    </div>
  );
}