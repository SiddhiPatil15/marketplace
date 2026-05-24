import React from "react";

function Button({ children, variant = "solid", className = "", as: Component = "button", ...props }) {
  const base = "inline-flex items-center justify-center rounded-2xl font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/40";
  const variants = {
    solid: "bg-gradient-to-r from-indigo-500 via-violet-600 to-fuchsia-500 text-white shadow-[0_20px_60px_-30px_rgba(79,70,229,0.8)] hover:shadow-[0_20px_80px_-35px_rgba(79,70,229,0.9)]",
    ghost: "bg-white/10 text-cyan-200 border border-white/10 hover:bg-white/15",
    outline: "border border-slate-600 text-slate-100 hover:border-cyan-400 hover:text-cyan-200",
  };

  return (
    <Component className={`${base} ${variants[variant] ?? variants.solid} ${className}`} {...props}>
      {children}
    </Component>
  );
}

export default Button;
