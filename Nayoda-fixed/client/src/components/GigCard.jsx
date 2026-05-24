import React from "react";
import Badge from "./ui/Badge";

function GigCard({ title, skills, budget, rating, duration, author }) {
  return (
    <article className="group overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-slate-900/80 via-slate-950/80 to-slate-900/80 p-6 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.5)] transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:shadow-[0_30px_90px_-30px_rgba(56,189,248,0.35)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-cyan-300/70">{author}</p>
          <h3 className="mt-3 text-xl font-semibold text-white leading-tight">{title}</h3>
        </div>
        <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-2 text-sm font-semibold text-cyan-200">
          ${budget}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-4 text-sm text-slate-400">
        <span>{duration}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/80 px-3 py-1 text-cyan-200">
          ★ {rating}
        </span>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {skills.map((skill) => (
          <Badge key={skill}>{skill}</Badge>
        ))}
      </div>
      <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5 text-sm text-slate-400">
        <span className="text-slate-500">Fast delivery</span>
        <button className="rounded-3xl bg-white/5 px-4 py-2 text-sm font-semibold text-cyan-300 transition hover:bg-white/10 hover:text-white">
          View details
        </button>
      </div>
    </article>
  );
}

export default GigCard;
