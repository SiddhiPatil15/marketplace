import { Link } from "react-router-dom";
import Button from "./ui/Button";

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl px-6 py-4 shadow-[0_20px_60px_-40px_rgba(15,23,42,0.85)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 text-white">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 via-violet-600 to-cyan-500 shadow-[0_24px_80px_-40px_rgba(79,70,229,0.8)]">
            <span className="text-lg font-black">F</span>
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-200/80">Freelance</p>
            <p className="text-lg font-semibold text-white">Flow</p>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <Link to="/" className="transition hover:text-white">Home</Link>
          <Link to="/gigs" className="transition hover:text-white">Marketplace</Link>
          <Link to="/dashboard" className="transition hover:text-white">Dashboard</Link>
          <Link to="/chat" className="transition hover:text-white">Chat</Link>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white transition">Login</Link>
          <Button as="a" href="/register" variant="solid" className="hidden sm:inline-flex px-5 py-3">
            Register
          </Button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
