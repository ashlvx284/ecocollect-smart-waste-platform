"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Recycle, Menu, X, ChevronDown, User, LogOut, LayoutDashboard } from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";

export default function Navbar() {
  const { data: session } = useSession();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const user = session?.user;
  const dashboardPath =
    user?.role === "ADMIN"
      ? "/admin/dashboard"
      : user?.role === "OPERATOR"
      ? "/operator/dashboard"
      : "/dashboard";

  const handleLogout = async () => {
    await signOut();
    setDropdownOpen(false);
    router.push("/login");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-emerald-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-emerald-700 font-bold text-xl">
          <Recycle className="h-7 w-7 text-emerald-600" />
          <span>EcoCollect</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-700">
          <Link href="/" className="hover:text-emerald-600">Home</Link>
          <Link href="/about" className="hover:text-emerald-600">About Us</Link>
          <Link href="/services" className="hover:text-emerald-600">Services</Link>
          <Link href="/waste-categories" className="hover:text-emerald-600">Categories</Link>
        </div>

        {/* Auth Section */}
        <div className="hidden md:flex items-center gap-3">
          {!user ? (
            <>
              <Link href="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50">
                Login
              </Link>
              <Link href="/register" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
                Register
              </Link>
            </>
          ) : (
            <div className="relative flex items-center gap-3">
              <Link href={dashboardPath} className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1.5 text-sm font-medium hover:bg-gray-50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                  {user.name?.[0]?.toUpperCase() || "U"}
                </span>
                <span className="max-w-[100px] truncate">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-gray-500" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-12 w-48 rounded-xl border bg-white py-2 shadow-lg">
                  <div className="border-b px-4 py-2">
                    <p className="text-xs font-semibold text-gray-900 truncate">{user.name}</p>
                    <p className="text-[11px] text-emerald-600 font-medium">{user.role || "CUSTOMER"}</p>
                  </div>
                  <Link href="/dashboard/profile" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    <User className="h-4 w-4" /> Profile
                  </Link>
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button className="md:hidden p-2 text-gray-700" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="md:hidden border-t bg-white px-4 py-4 space-y-3 text-sm font-medium">
          <Link href="/" onClick={() => setMenuOpen(false)} className="block">Home</Link>
          <Link href="/about" onClick={() => setMenuOpen(false)} className="block">About Us</Link>
          <Link href="/services" onClick={() => setMenuOpen(false)} className="block">Services</Link>
          <Link href="/waste-categories" onClick={() => setMenuOpen(false)} className="block">Categories</Link>
          {!user ? (
            <div className="flex gap-2 pt-2">
              <Link href="/login" className="flex-1 rounded-lg border border-emerald-600 py-2 text-center text-emerald-700">Login</Link>
              <Link href="/register" className="flex-1 rounded-lg bg-emerald-600 py-2 text-center text-white">Register</Link>
            </div>
          ) : (
            <div className="space-y-2 pt-2 border-t">
              <Link href={dashboardPath} onClick={() => setMenuOpen(false)} className="block text-emerald-700">Dashboard</Link>
              <Link href="/dashboard/profile" onClick={() => setMenuOpen(false)} className="block">Profile</Link>
              <button onClick={handleLogout} className="block text-red-600">Logout</button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}