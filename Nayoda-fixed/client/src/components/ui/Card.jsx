import React from "react";

function Card({ children, className = "" }) {
  return (
    <div className={`rounded-[32px] border border-white/10 bg-slate-900/70 backdrop-blur-xl shadow-[0_30px_80px_-40px_rgba(15,23,42,0.8)] ${className}`}>
      {children}
    </div>
  );
}

export default Card;
