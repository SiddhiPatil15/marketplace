function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950/95 py-14 text-slate-400">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/70">Freelance Flow</p>
          <p className="max-w-md text-sm text-slate-400">A polished freelance marketplace UI designed for modern startups, founders, and premium talent networks.</p>
        </div>
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Explore</p>
          <div className="space-y-2 text-sm text-slate-400">
            <div>Marketplace</div>
            <div>Dashboard</div>
            <div>Chat</div>
          </div>
        </div>
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Support</p>
          <div className="space-y-2 text-sm text-slate-400">
            <div>Privacy</div>
            <div>Terms</div>
            <div>Contact</div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
