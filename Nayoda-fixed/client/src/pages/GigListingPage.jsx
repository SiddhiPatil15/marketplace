import { useState } from "react";
import Navbar from "../components/Navbar";
import GigCard from "../components/GigCard";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";

const categories = ["All", "Web Development", "Design", "Marketing", "Product", "AI / ML", "Finance"];
const gigs = [
  {
    id: "gig-01",
    title: "Enterprise SaaS UI Design",
    skills: ["Figma", "UI", "Product"],
    budget: "3.2k",
    rating: "4.9",
    duration: "10 days",
    author: "DesignCo",
  },
  {
    id: "gig-02",
    title: "Next.js Landing Page Build",
    skills: ["Next.js", "React", "Tailwind"],
    budget: "2.1k",
    rating: "4.8",
    duration: "7 days",
    author: "Launch Lab",
  },
  {
    id: "gig-03",
    title: "Product Marketing Strategy",
    skills: ["Growth", "Strategy", "SEO"],
    budget: "1.7k",
    rating: "4.7",
    duration: "14 days",
    author: "Growth Works",
  },
];

function GigListingPage() {
  const [activeCategory, setActiveCategory] = useState("All");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
        <div className="mb-12 grid gap-8 lg:grid-cols-[1.45fr_0.85fr]">
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">Discover gigs</p>
            <h1 className="text-5xl font-semibold text-white sm:text-6xl">Search premium freelance projects.</h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-400">
              Filter by category, timeline, budget, and top-rated talent to find the right opportunity for your next launch.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-[28px] border border-white/10 bg-slate-900/70 px-4 py-4 shadow-[0_30px_80px_-55px_rgba(15,23,42,0.9)]">
              <input
                type="search"
                placeholder="Search gigs by keywords, skills, or role"
                className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-5 py-4 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
              />
              <Button variant="solid" className="whitespace-nowrap px-6 py-4">Search</Button>
            </div>
          </div>

          <aside className="rounded-[32px] border border-white/10 bg-slate-900/80 p-6 shadow-[0_30px_90px_-50px_rgba(15,23,42,0.9)]">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Quick filters</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    activeCategory === category ? "bg-cyan-500/20 text-cyan-200" : "bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
            <div className="mt-8 space-y-4 rounded-[28px] border border-white/10 bg-slate-950/70 p-5">
              <div>
                <p className="text-sm text-slate-400">Featured tag</p>
                <Badge className="mt-3">New Projects</Badge>
              </div>
              <div className="rounded-3xl bg-slate-900/70 p-4">
                <p className="text-sm text-slate-400">Most active</p>
                <p className="mt-2 text-white">24 new opportunities today</p>
              </div>
              <Button variant="ghost" className="w-full py-3">View all categories</Button>
            </div>
          </aside>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {gigs.map((gig) => (
            <GigCard key={gig.id} {...gig} />
          ))}
        </div>
      </main>
    </div>
  );
}

export default GigListingPage;
