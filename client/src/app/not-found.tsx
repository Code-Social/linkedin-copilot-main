
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-white flex items-center justify-center px-4">
      <section className="w-full max-w-5xl py-10">

        <div className="text-center">

          {/* 404 Background */}
          <div
            className="h-[400px] w-full bg-center bg-no-repeat bg-contain flex items-start justify-center"
            style={{
              backgroundImage:
                "url('https://cdn.dribbble.com/users/285475/screenshots/2083086/dribbble_1.gif')",
            }}
          >
            <h1 className="font-serif text-[80px] font-bold text-black">
              404
            </h1>
          </div>

          {/* Content */}
          <div className="-mt-12 relative z-10">

            <h2 className="font-serif text-3xl md:text-4xl font-bold text-gray-900">
              Look like you're lost
            </h2>

            <p className="mt-4 text-gray-600 text-base">
              The page you are looking for is not available!
            </p>

            {/* Home Button */}
            <Link
              href="/"
              className="inline-block mt-6 px-6 py-3 bg-[#39ac31] text-white font-semibold rounded-sm hover:bg-green-700 transition-colors duration-300"
            >
              Go to Home
            </Link>

          </div>
        </div>
      </section>
    </main>
  );
}
