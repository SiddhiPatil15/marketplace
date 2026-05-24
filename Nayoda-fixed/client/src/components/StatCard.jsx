import React from "react";

function StatCard({ title, value, delta, icon, className = "" }) {
  return (
    <div className={`rounded-[28px] border border-white/10 bg-slate-900/65 p-6 shadow-[0_32px_90px_-50px_rgba(15,23,42,0.95)] ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-400">{title}</p>
          <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
        </div>
        <div className="rounded-3xl bg-slate-800 p-3 text-cyan-300 shadow-[0_10px_30px_-20px_rgba(14,165,233,0.6)]">{icon}</div>
      </div>
      {delta && <p className="mt-4 text-sm text-slate-400">{delta}</p>}
    </div>
  );
}

export default StatCard;
