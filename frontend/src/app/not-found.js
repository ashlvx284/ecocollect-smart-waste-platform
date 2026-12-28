import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-6xl font-bold text-emerald-600">404</h1>
      <h2 className="mt-2 text-2xl font-bold text-gray-900">Page Not Found</h2>
      <p className="mt-2 text-sm text-gray-600">The page you are looking for does not exist or has been moved.</p>
      <Link href="/" className="mt-6 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
        Back to Home
      </Link>
    </div>
  );
}