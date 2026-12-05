export default function Loading() {
  return (
    <main className="min-h-screen bg-white">
      {/* Hero skeleton */}
      <section className="relative h-[80vh] bg-gray-100 animate-pulse">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-12 w-3/4 max-w-2xl bg-gray-200 rounded" />
        </div>
      </section>

      {/* Sections skeleton */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-6xl space-y-8">
          <div className="h-8 w-1/3 bg-gray-200 rounded animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-gray-100 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
