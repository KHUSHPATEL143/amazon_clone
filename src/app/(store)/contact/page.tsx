export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">Contact Us</h1>
      <p className="mt-4 text-base text-gray-600">
        Have questions about an order, delivery, or return? Reach out to our support team.
      </p>
      <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-6 text-sm text-gray-700 space-y-2">
        <p>
          <strong>Email:</strong> support@shopnext.com
        </p>
        <p>
          <strong>Hours:</strong> Monday – Saturday, 9:00 AM – 6:00 PM
        </p>
      </div>
    </div>
  );
}
