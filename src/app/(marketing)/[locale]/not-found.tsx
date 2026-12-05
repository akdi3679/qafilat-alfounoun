import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="max-w-md text-center space-y-6">
        <div className="text-8xl font-bold text-gray-200">404</div>
        <h1 className="text-2xl font-bold text-gray-900">
          Page not found
        </h1>
        <p className="text-gray-600">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-col gap-3">
          <Link
            href="/"
            className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            Go to homepage
          </Link>
          <Link
            href="/contact"
            className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Contact us
          </Link>
        </div>
      </div>
    </main>
  );
}
