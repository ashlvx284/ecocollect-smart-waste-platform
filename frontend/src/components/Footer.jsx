import Link from "next/link";
import { Recycle, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-emerald-950 text-emerald-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 md:grid-cols-4">
        {/* Brand */}
        <div>
          <Link href="/" className="flex items-center gap-2 text-white font-bold text-xl mb-3">
            <Recycle className="h-7 w-7 text-emerald-400" />
            <span>EcoCollect</span>
          </Link>
          <p className="text-sm text-emerald-200/80 leading-relaxed">
            Smart waste collection & recycling platform helping households and businesses build a cleaner, greener community.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-semibold text-white mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm text-emerald-200/80">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li><Link href="/about" className="hover:text-white">About Us</Link></li>
            <li><Link href="/services" className="hover:text-white">Our Services</Link></li>
            <li><Link href="/waste-categories" className="hover:text-white">Waste Categories</Link></li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h4 className="font-semibold text-white mb-3">Waste Categories</h4>
          <ul className="space-y-2 text-sm text-emerald-200/80">
            <li><Link href="/waste-categories" className="hover:text-white">Plastic Waste</Link></li>
            <li><Link href="/waste-categories" className="hover:text-white">Paper & Cardboard</Link></li>
            <li><Link href="/waste-categories" className="hover:text-white">Glass & Metal</Link></li>
            <li><Link href="/waste-categories" className="hover:text-white">E-Waste & Organic</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-semibold text-white mb-3">Contact Us</h4>
          <ul className="space-y-2 text-sm text-emerald-200/80">
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-emerald-400" /> support@ecocollect.com</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-emerald-400" /> +880 1700-000000</li>
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-emerald-400" /> Dhaka, Bangladesh</li>
          </ul>
          <div className="flex gap-4 mt-4 text-xs">
            <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:text-white font-semibold">X</a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-white">Facebook</a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-white">LinkedIn</a>
          </div>
        </div>
      </div>

      <div className="border-t border-emerald-900">
        <div className="mx-auto max-w-7xl px-4 py-4 flex flex-col sm:flex-row items-center justify-between text-xs text-emerald-300/70 gap-2">
          <p>© 2026 EcoCollect. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms & Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}