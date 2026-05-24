import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "../store/slices/authSlice";

function DashboardLayout({ children }) {
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/login");
  };

  const navItems = [
    { label: "Overview", to: "/dashboard", icon: "📊" },
    { label: "Marketplace", to: "/gigs", icon: "💼" },
    ...(user?.role === "client" ? [{ label: "Post Gig", to: "/gigs/create", icon: "✍️" }] : []),
    // Clients see their posted gigs + proposals on the Proposals tab
    ...(user?.role === "client" ? [{ label: "My Proposals", to: "/proposals", icon: "📋" }] : []),
    { label: "Messages", to: "/chat", icon: "💬" },
    { label: "Payments", to: "/payment", icon: "💰" },
    { label: "Notifications", to: "/notifications", icon: "🔔", badge: unreadCount },
    ...(user?.role === "admin" ? [{ label: "Admin Panel", to: "/admin", icon: "⚙" }] : []),
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[280px_1fr]">
        <aside className="border-r border-white/10 bg-slate-950/95 px-5 py-7 shadow-[0_20px_80px_-50px_rgba(15,23,42,0.95)] backdrop-blur-xl flex flex-col">
          <div className="mb-8 flex items-center gap-3">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-600 to-cyan-500 text-white shadow-lg">
              <span className="text-lg font-bold">N</span>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-cyan-200/80">Freelance</p>
              <p className="text-xl font-semibold text-white">Nayoda</p>
            </div>
          </div>

          <nav className="space-y-1.5 text-sm text-slate-300 flex-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3 transition ${
                    isActive
                      ? "bg-cyan-400/12 text-white border border-cyan-400/20"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span>{item.icon}</span>
                    {item.label}
                  </span>
                  {item.badge > 0 && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-400 text-xs font-bold text-slate-950">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 rounded-[24px] border border-white/10 bg-slate-900/70 p-5 shadow-[0_30px_80px_-50px_rgba(15,23,42,0.85)]">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Account</p>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/15 to-indigo-500/20 text-lg font-semibold text-cyan-200">
                {user?.name?.charAt(0).toUpperCase() || "?"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white truncate">{user?.name || "User"}</p>
                <p className="text-xs text-slate-500 capitalize">{user?.role || "member"}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="mt-4 w-full rounded-2xl border border-white/10 py-2 text-xs text-slate-400 hover:bg-red-500/10 hover:text-red-300 transition"
            >
              Sign Out
            </button>
          </div>
        </aside>

        <main className="px-6 py-6 lg:px-8 lg:py-8">
          <div className="mb-6 flex flex-col gap-4 rounded-[28px] bg-slate-900/80 px-6 py-5 shadow-[0_40px_120px_-80px_rgba(15,23,42,0.9)] sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.32em] text-cyan-300/70">Dashboard</p>
              <h1 className="mt-1 text-2xl font-semibold text-white">Your workspace</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link to="/notifications" className="relative inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-800/80 px-4 py-2.5 text-sm text-slate-200 transition hover:bg-slate-800">
                <span>🔔</span>
                {unreadCount > 0 && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-cyan-400 text-xs font-bold text-slate-950">{unreadCount}</span>
                )}
              </Link>
            </div>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
