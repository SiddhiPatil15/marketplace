import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import GigCard from "../components/GigCard";

const featuredGigs = [
  {
    title: "Premium React Dashboard Design",
    skills: ["React", "Tailwind", "UI/UX"],
    budget: "2.4k",
    rating: "4.9",
    duration: "7 days",
    author: "Violet Labs",
  },
  {
    title: "Full-stack SaaS MVP",
    skills: ["Node.js", "MongoDB", "Stripe"],
    budget: "3.8k",
    rating: "5.0",
    duration: "14 days",
    author: "Growth Agency",
  },
  {
    title: "Branding & Motion Design",
    skills: ["Figma", "Branding", "Animation"],
    budget: "1.2k",
    rating: "4.8",
    duration: "5 days",
    author: "Studio Nova",
  },
];

const stats = [
  { label: "Projects Delivered", value: "1.2k+" },
  { label: "Trusted Freelancers", value: "860+" },
  { label: "Average Success", value: "98%" },
];

const categories = ["Web Development", "Design", "Marketing", "Product", "AI / ML", "Finance"];

function Home() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <section className="relative overflow-hidden px-6 pb-20 pt-10 lg:px-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_45%)]" />
        <div className="pointer-events-none absolute right-0 top-24 h-72 w-72 rounded-full bg-gradient-to-br from-violet-500/20 to-indigo-500/5 blur-3xl" />
        <div className="mx-auto flex max-w-7xl flex-col gap-16 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-8">
            <span className="inline-flex rounded-full border border-cyan-400/15 bg-slate-800/70 px-4 py-1 text-sm text-cyan-200 shadow-[0_10px_40px_-30px_rgba(14,165,233,0.8)]">
              Modern freelance marketplace for premium startups
            </span>
            <div className="space-y-6">
              <h1 className="text-5xl font-semibold tracking-tight text-white md:text-6xl">
                Launch your next project with elite freelancers.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-400">
                Discover verified talent, manage proposals, chat in real time, and pay securely with modern SaaS workflows built for ambition.
              </p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link to="/register" className="inline-flex items-center justify-center rounded-3xl bg-gradient-to-r from-indigo-500 via-violet-600 to-cyan-400 px-8 py-4 text-base font-semibold text-white shadow-[0_25px_80px_-40px_rgba(79,70,229,0.9)] transition hover:-translate-y-0.5">
                Hire Freelancer
              </Link>
              <Link to="/login" className="inline-flex items-center justify-center rounded-3xl border border-white/10 bg-white/5 px-8 py-4 text-base font-semibold text-slate-100 transition hover:bg-white/10">
                Find Work
              </Link>
            </div>
          </div>

          <div className="relative max-w-xl rounded-[32px] border border-white/10 bg-slate-900/70 p-8 shadow-[0_40px_120px_-80px_rgba(15,23,42,0.85)] backdrop-blur-xl">
            <div className="absolute -right-12 top-12 h-40 w-40 rounded-full bg-gradient-to-br from-cyan-400/30 to-indigo-500/10 blur-3xl" />
            <div className="space-y-6 text-slate-100">
              <div className="flex items-center justify-between gap-3 rounded-3xl bg-slate-950/60 p-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">Live requests</p>
                  <p className="mt-3 text-3xl font-semibold">23</p>
                </div>
                <div className="rounded-3xl bg-slate-800/80 px-4 py-3 text-sm text-cyan-200">Today</div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {stats.map((stat) => (
                  <div key={stat.label} className="rounded-[28px] border border-white/10 bg-slate-950/70 p-5">
                    <p className="text-sm uppercase tracking-[0.22em] text-slate-500">{stat.label}</p>
                    <p className="mt-3 text-3xl font-semibold text-white">{stat.value}</p>
                  </div>
                ))}
              </div>
              <div className="grid gap-4 rounded-[28px] border border-white/10 bg-slate-950/70 p-5">
                <div className="flex items-center justify-between text-sm text-slate-400">
                  <span>24h Active freelancers</span>
                  <span className="text-cyan-300">+12%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 pb-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">Trusted by teams</p>
              <h2 className="mt-3 text-4xl font-semibold text-white">Built for ambitious teams and founders.</h2>
            </div>
            <div className="flex flex-wrap gap-3 text-sm text-slate-400">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-3xl border border-white/10 bg-slate-900/70 px-4 py-3">
                  <span className="block text-xs uppercase tracking-[0.25em] text-slate-500">{stat.label}</span>
                  <span className="mt-2 block text-xl font-semibold text-white">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {featuredGigs.map((gig) => (
              <GigCard key={gig.title} {...gig} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-950/80 px-6 py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">Top categories</p>
            <h2 className="mt-3 text-4xl font-semibold text-white">Find work across the most in-demand fields.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <div key={category} className="rounded-[32px] border border-white/10 bg-slate-900/70 p-8 text-left shadow-[0_30px_80px_-50px_rgba(15,23,42,0.9)]">
                <p className="text-xl font-semibold text-white">{category}</p>
                <p className="mt-3 text-sm text-slate-400">Premium freelancers available for your next project.</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Home;