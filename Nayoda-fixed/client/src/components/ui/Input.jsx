import React from "react";

function Input({ label, className = "", ...props }) {
  return (
    <label className="block text-left space-y-2 text-slate-300">
      {label && <span className="text-sm font-medium text-slate-300/80">{label}</span>}
      <input
        className={`w-full rounded-3xl border border-slate-700/90 bg-slate-950/70 px-4 py-3 text-slate-100 transition duration-300 placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 ${className}`}
        {...props}
      />
    </label>
  );
}

export default Input;
