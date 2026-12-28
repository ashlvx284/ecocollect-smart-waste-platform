export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 space-y-4">
      <h1 className="text-3xl font-bold text-gray-900">Terms & Conditions</h1>
      <p className="text-sm text-gray-600 leading-relaxed">
        Customers agree to provide accurate waste descriptions and pickup locations. Final collection fees are calculated strictly based on the actual weight recorded by our assigned Operator.
      </p>
      <p className="text-sm text-gray-600 leading-relaxed">
        Requests may be cancelled only before collection starts (REQUESTED, APPROVED, or SCHEDULED status).
      </p>
    </div>
  );
}