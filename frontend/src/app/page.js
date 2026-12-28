"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Leaf,
  ShieldCheck,
  Clock,
  Truck,
  Recycle,
  CheckCircle2,
  CreditCard,
  Send,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function HomePage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    apiFetch("/api/categories")
      .then((data) => setCategories(data))
      .catch(() => setCategories([]));
  }, []);

  const steps = [
    { icon: Send, title: "Submit Request", desc: "Choose categories, estimated weight & pickup time." },
    { icon: CheckCircle2, title: "Admin Approves", desc: "Admin reviews and assigns a nearby operator." },
    { icon: Truck, title: "Waste Collected", desc: "Operator picks up waste & records actual weight." },
    { icon: CreditCard, title: "Easy Payment", desc: "Pay the verified final fee securely online." },
    { icon: Recycle, title: "Sorted & Recycled", desc: "Waste is processed responsibly at recycling centers." },
  ];

  return (
    <div>
      {/* Section 1: Hero */}
      <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-700/60 px-3 py-1 text-xs font-medium text-emerald-100 mb-4">
              <Leaf className="h-3.5 w-3.5" /> Cleaner Cities, Smarter Recycling
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight mb-5">
              Smart Waste Collection & Recycling at Your Doorstep
            </h1>
            <p className="text-emerald-100/90 text-lg mb-8 leading-relaxed">
              Request waste pickup for your home or business, track collection in real time, and help turn everyday waste into reusable resources.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/dashboard/request-pickup"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
              >
                Request Waste Pickup <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-400 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Explore Services
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="rounded-2xl overflow-hidden shadow-2xl border border-emerald-700/50 bg-emerald-800/40 p-2"
          >
            <img
              src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=900&q=80"
              alt="Waste recycling bins"
              className="w-full h-80 object-cover rounded-xl"
            />
          </motion.div>
        </div>
      </section>

      {/* Section 2: Dynamic Waste Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">Active Waste Categories</h2>
          <p className="mt-2 text-gray-600">Select from the waste types we currently collect and recycle.</p>
        </div>

        {categories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">
            No active categories yet. Log in as Admin to add waste categories!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <div key={cat._id} className="rounded-2xl border bg-white overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
                <img src={cat.image} alt={cat.name} className="h-48 w-full object-cover" />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-lg text-gray-900">{cat.name}</h3>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      ৳{cat.pricePerKg}/kg
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 flex-1">{cat.description}</p>
                  <Link
                    href="/waste-categories"
                    className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    Learn More <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Why Choose Us */}
      <section className="bg-emerald-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-10">Why Choose EcoCollect?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Clock, title: "Fast & Scheduled Pickups", desc: "Pick a date and time slot that works best for you." },
              { icon: ShieldCheck, title: "Transparent Pricing", desc: "Fair per-kg rates verified by actual collected weight." },
              { icon: Leaf, title: "Eco-Friendly Recycling", desc: "Track how much of your waste is actually recycled." },
            ].map((item, i) => (
              <div key={i} className="rounded-2xl bg-white p-6 shadow-sm border border-emerald-100">
                <item.icon className="h-10 w-10 text-emerald-600 mb-4" />
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-10">How It Works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {steps.map((step, idx) => (
            <div key={idx} className="rounded-2xl border bg-white p-5 text-center relative">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <step.icon className="h-6 w-6" />
              </div>
              <span className="text-xs font-bold text-emerald-600">STEP {idx + 1}</span>
              <h3 className="font-semibold text-gray-900 mt-1">{step.title}</h3>
              <p className="text-xs text-gray-600 mt-1">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: Recycling Awareness */}
      <section className="bg-white border-y py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <img
            src="https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=800&q=80"
            alt="Recycling awareness"
            className="rounded-2xl h-72 w-full object-cover shadow"
          />
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Small Steps, Big Environmental Impact</h2>
            <p className="text-gray-600 mb-4 leading-relaxed">
              Separating plastic, paper, glass, and organic waste at home cuts landfill pollution and saves energy. Use our Eco AI Assistant anytime to learn how to sort your waste correctly.
            </p>
            <Link
              href="/waste-categories"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              View Sorting Guide <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 6 (Extra 1): Community Impact */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: "100%", label: "Tracked Collections" },
            { value: "24/7", label: "AI Recycling Guide" },
            { value: "3 Roles", label: "Unified Platform" },
            { value: "Zero", label: "Hidden Charges" },
          ].map((stat, i) => (
            <div key={i} className="rounded-xl bg-white border p-6 shadow-sm">
              <p className="text-2xl font-bold text-emerald-700">{stat.value}</p>
              <p className="text-xs text-gray-600 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6 (Extra 2): Call to Action */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-emerald-700 px-6 py-12 text-center text-white">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">Ready to recycle smarter?</h2>
          <p className="text-emerald-100 mb-6">Create your free customer account and schedule your first pickup today.</p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
          >
            Get Started Now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}