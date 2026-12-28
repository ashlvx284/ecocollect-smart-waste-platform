export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 space-y-4">
      <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
      <p className="text-sm text-gray-600 leading-relaxed">
        EcoCollect collects only the necessary information (name, email, phone number, and pickup address) required to provide waste collection and recycling services.
      </p>
      <p className="text-sm text-gray-600 leading-relaxed">
        We securely store authentication credentials using Better Auth and never sell your personal data to third parties.
      </p>
    </div>
  );
}