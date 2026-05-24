import React from "react";

function Badge({ children, className = "" }) {
  return (
    <span className={`inline-flex rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-200 ${className}`}>
      {children}
    </span>
  );
}

export default Badge;
