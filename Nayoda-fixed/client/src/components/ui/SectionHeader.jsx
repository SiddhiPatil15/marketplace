import React from "react";

function SectionHeader({ title, subtitle, className = "" }) {
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center gap-3 text-sm uppercase tracking-[0.3em] text-cyan-300/75">
        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_20px_rgba(56,189,248,0.25)]"></span>
        <span>Dashboard insights</span>
      </div>
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white">{title}</h2>
        {subtitle && <p className="max-w-2xl text-slate-400">{subtitle}</p>}
      </div>
    </div>
  );
}

export default SectionHeader;
