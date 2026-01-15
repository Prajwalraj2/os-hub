import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-64px)] bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl">
            Find Your Perfect
            <span className="block text-blue-600">Open Source Project</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
            Discover projects that match your skills. Filter by language, 
            difficulty, and activity. Start contributing today.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              href="/explore"
              className="rounded-lg bg-blue-600 px-6 py-3 text-lg font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors"
            >
              Explore Projects
            </Link>
            <Link
              href="/api/auth/signin"
              className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-lg font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
            >
              Sign in with GitHub
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Feature 1 */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="text-3xl">🔍</div>
            <h3 className="mt-4 text-xl font-semibold text-gray-900">
              Advanced Filters
            </h3>
            <p className="mt-2 text-gray-600">
              Filter by language, stars, activity level, and "good first issues".
            </p>
          </div>

          {/* Feature 2 */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="text-3xl">📊</div>
            <h3 className="mt-4 text-xl font-semibold text-gray-900">
              Health Scores
            </h3>
            <p className="mt-2 text-gray-600">
              See project health at a glance - activity, maintainer response time, and more.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="text-3xl">⭐</div>
            <h3 className="mt-4 text-xl font-semibold text-gray-900">
              Save & Track
            </h3>
            <p className="mt-2 text-gray-600">
              Bookmark projects and get notified about new issues matching your skills.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-t border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600">0</div>
              <div className="mt-2 text-gray-600">Projects</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600">0</div>
              <div className="mt-2 text-gray-600">Good First Issues</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600">50+</div>
              <div className="mt-2 text-gray-600">Languages</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600">1</div>
              <div className="mt-2 text-gray-600">Users</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
