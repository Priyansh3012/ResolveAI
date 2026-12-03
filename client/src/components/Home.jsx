import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-slate-950 text-white">
      {/* Background image and overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `
      linear-gradient(
        90deg,
        rgba(5, 16, 43, 0.75),
        rgba(9, 35, 85, 0.35)
      ),
      url("/images/resolveai-background.png")
    `,
        }}
      />

      {/* Decorative background */}
      <div className="absolute -right-40 top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

      {/* Navbar */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-7 lg:px-10">
        <Link to="/" className="text-3xl font-bold tracking-tight">
          Resolve<span className="text-blue-400">AI</span>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-5">
          <Link
            to="/login"
            className="rounded-lg border border-white/50 px-5 py-2.5 text-sm font-semibold transition hover:bg-white/10 sm:px-7"
          >
            Login
          </Link>

          <Link
            to="/signup"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 sm:px-7"
          >
            Sign Up
          </Link>
        </nav>
      </header>

      {/* Hero section */}
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-6 py-16 lg:px-10">
        <div className="max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-2 text-sm text-blue-300">
            <span className="h-2 w-2 rounded-full bg-blue-400" />
            AI-Powered IT Service Management
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-7xl">
            Smarter IT Support.
            <span className="block text-blue-400">Faster Resolutions.</span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            Raise, manage, and resolve IT support tickets efficiently. ResolveAI
            uses AI-assisted classification and priority recommendations to help
            support teams work smarter.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/signup"
              className="rounded-lg bg-blue-600 px-8 py-3.5 font-semibold shadow-lg shadow-blue-600/25 transition hover:-translate-y-0.5 hover:bg-blue-500"
            >
              Get Started
            </Link>

            <Link
              to="/login"
              className="rounded-lg border border-white/40 px-8 py-3.5 font-semibold transition hover:bg-white/10"
            >
              Login
            </Link>
          </div>

          {/* Features */}
          <div className="mt-14 flex flex-wrap gap-x-8 gap-y-4 text-sm text-slate-300">
            <div className="flex items-center gap-2">
              <span className="text-blue-400">●</span>
              AI Ticket Classification
            </div>

            <div className="flex items-center gap-2">
              <span className="text-blue-400">●</span>
              Role-Based Access
            </div>

            <div className="flex items-center gap-2">
              <span className="text-blue-400">●</span>
              Ticket Tracking
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 px-6 py-6 text-center text-sm text-slate-400">
        © {new Date().getFullYear()} ResolveAI. AI-Powered IT Service
        Management.
      </footer>
    </div>
  );
}

export default Home;
