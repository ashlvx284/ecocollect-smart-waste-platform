import Link from "next/link";
import { Leaf, Recycle, Users, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 space-y-12">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900">About EcoCollect</h1>
        <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
          We are building a smarter, cleaner, and more sustainable future by connecting households, businesses, and recycling hubs through one seamless platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: Recycle, title: "Our Mission", desc: "Make responsible waste disposal and recycling effortless for every household and business." },
          { icon: Leaf, title: "Eco Impact", desc: "Reduce landfill waste by accurately sorting and tracking recyclable materials." },
          { icon: Users, title: "Community Driven", desc: "Empowering local operators and educating citizens with AI-powered recycling guidance." },
        ].map((item, i) => (
          <div key={i} className="rounded-2xl border bg-white p-6 shadow-sm text-center">
            <item.icon className="mx-auto h-10 w-10 text-emerald-600 mb-3" />
            <h2 className="font-bold text-lg text-gray-900 mb-2">{item.title}</h2>
            <p className="text-sm text-gray-600">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Link href="/register" className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700">
          Join EcoCollect Today <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}