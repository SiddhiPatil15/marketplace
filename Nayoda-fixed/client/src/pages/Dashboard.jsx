import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { fetchNotifications } from "../store/slices/notificationsSlice";
import DashboardLayout from "../layouts/DashboardLayout";
import StatCard from "../components/StatCard";
import GigCard from "../components/GigCard";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, token, isAuthenticated } = useSelector((state) => state.auth);
  const { notifications } = useSelector((state) => state.notifications);

  const [dashboardData, setDashboardData] = useState(null);
  const [myGigs, setMyGigs] = useState([]);
  const [loadingGigs, setLoadingGigs] = useState(false);
  const [loadingDash, setLoadingDash] = useState(true);

  const authHeaders = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (!isAuthenticated) { navigate("/login"); return; }
    fetchDashboard();
    dispatch(fetchNotifications({ limit: 5 }));
    loadGigs();
  }, [isAuthenticated, user]);

  const fetchDashboard = async () => {
    setLoadingDash(true);
    try {
      const endpoint = user?.role === "client" ? "client" : "freelancer";
      const res = await axios.get(`${API_URL}/dashboard/${endpoint}`, { headers: authHeaders });
      setDashboardData(res.data.dashboard);
    } catch (e) { console.error(e); }
    setLoadingDash(false);
  };

  const loadGigs = async () => {
    if (!user) return;
    setLoadingGigs(true);
    try {
      const query = user.role === "client"
        ? `?client=${user.id || user._id}`
        : "?status=open";
      const res = await axios.get(`${API_URL}/gigs${query}`, { headers: authHeaders });
      setMyGigs(res.data.gigs || []);
    } catch (e) { console.error(e); }
    setLoadingGigs(false);
  };

  if (!isAuthenticated) return null;

  const stats = [
    {
      title: user?.role === "freelancer" ? "Applied Proposals" : "Posted Projects",
      value: user?.role === "freelancer"
        ? dashboardData?.totalProposals ?? "—"
        : dashboardData?.totalGigs ?? "—",
      delta: "Real-time",
      icon: "📈",
    },
    {
      title: "Accepted Projects",
      value: dashboardData?.acceptedProjects ?? "—",
      delta: "Active work",
      icon: "✅",
    },
    {
      title: "Notifications",
      value: notifications.filter(n => !n.isRead).length || 0,
      delta: "Unread",
      icon: "🔔",
    },
  ];

  const recentNotifications = notifications.slice(0, 3);

  return (
    <DashboardLayout>
      {/* STATS */}
      <div className="grid gap-6 lg:grid-cols-3">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={loadingDash ? "…" : stat.value}
            delta={stat.delta}
            icon={stat.icon}
          />
        ))}
      </div>

      {/* OVERVIEW */}
      <section className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* LEFT: Activity */}
        <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-6 shadow-[0_30px_80px_-50px_rgba(15,23,42,0.9)]">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">Overview</p>
              <h2 className="mt-3 text-2xl font-semibold text-white">
                {user?.role === "freelancer" ? "Available Gigs" : "Your Posted Gigs"}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {user?.role === "client" && (
                <button
                  onClick={() => navigate("/gigs/create")}
                  className="rounded-3xl bg-cyan-500/15 px-4 py-2 text-sm text-cyan-300 transition hover:bg-cyan-500/20"
                >
                  Post New Gig
                </button>
              )}
              <button
                onClick={loadGigs}
                className="rounded-3xl bg-slate-800/80 px-4 py-2 text-sm text-cyan-300 hover:bg-slate-800"
              >
                Refresh
              </button>
            </div>
          </div>

          {loadingGigs ? (
            <div className="space-y-4">
              <div className="h-24 rounded-3xl bg-slate-950/80 animate-pulse" />
              <div className="h-24 rounded-3xl bg-slate-950/80 animate-pulse" />
            </div>
          ) : myGigs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/10 bg-slate-950/40 p-10 text-center">
              <p className="text-slate-400">
                {user?.role === "client"
                  ? "No gigs posted yet. Visit the marketplace to get started."
                  : "No open gigs right now. Check back soon."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {myGigs.slice(0, 3).map((gig) => (
                <div
                  key={gig._id}
                  className="rounded-[28px] border border-white/10 bg-slate-950/70 p-5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm text-slate-400">
                        {user?.role === "freelancer" ? "Client" : "Gig"}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold text-white">{gig.title}</h3>
                    </div>
                    <span className={`rounded-3xl px-4 py-2 text-sm ${
                      gig.status === "open" ? "bg-cyan-500/15 text-cyan-300" :
                      gig.status === "in_progress" ? "bg-amber-500/15 text-amber-300" :
                      "bg-slate-800 text-cyan-200"
                    }`}>
                      {gig.status}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm text-slate-400">
                    <span>₹{gig.budget?.min}–₹{gig.budget?.max}</span>
                    <button
                      onClick={() => navigate(`/gigs/${gig._id}`)}
                      className="text-cyan-300 hover:text-white"
                    >
                      View →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT SIDE */}
        <div className="space-y-6">
          {/* PROFILE */}
          <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-6">
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">Profile</p>
            <div className="mt-4 space-y-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 text-2xl font-bold text-cyan-200">
                {user?.name?.charAt(0).toUpperCase() || "?"}
              </div>
              <p className="text-xl font-semibold text-white">{user?.name}</p>
              <p className="text-sm text-slate-500 capitalize">Role: {user?.role}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-200">
                  {user?.role}
                </span>
              </div>
            </div>
          </div>

          {/* RECENT NOTIFICATIONS (real) */}
          <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">Recent Notifications</p>
              <button onClick={() => navigate("/notifications")} className="text-xs text-cyan-400 hover:text-white">View all</button>
            </div>
            <div className="mt-2 space-y-3">
              {recentNotifications.length === 0 ? (
                <p className="text-sm text-slate-400">No notifications yet</p>
              ) : recentNotifications.map(n => (
                <div key={n._id} className={`rounded-2xl p-4 ${n.isRead ? "bg-slate-950/40" : "bg-cyan-500/5 border border-cyan-400/10"}`}>
                  <p className="text-xs text-slate-500">{n.title}</p>
                  <p className="mt-1 text-sm text-white">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ACCEPTED PROJECTS */}
      {dashboardData?.proposals?.some(p => p.status === "accepted") && (
        <section className="mt-8">
          <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-6">
            <div className="mb-6">
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">Accepted Projects</p>
              <h2 className="mt-3 text-2xl font-semibold text-white">Active Work</h2>
            </div>
            <div className="space-y-4">
              {dashboardData.proposals
                .filter(p => p.status === "accepted")
                .map(proposal => (
                  <div key={proposal._id} className="rounded-3xl border border-white/10 bg-slate-950/70 p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-semibold text-white">{proposal.gig?.title}</h3>
                        <p className="mt-2 text-slate-400">Bid Amount: ₹{proposal.bidAmount}</p>
                      </div>
                      <span className="rounded-3xl bg-emerald-500/20 px-4 py-2 text-sm text-emerald-300">Accepted</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </section>
      )}

      {/* FEATURED GIGS */}
      <section className="mt-8">
        <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-6">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">Marketplace</p>
              <h2 className="mt-3 text-2xl font-semibold text-white">Explore opportunities</h2>
            </div>
            <button onClick={() => navigate("/gigs")} className="rounded-3xl bg-slate-800/80 px-4 py-3 text-sm text-cyan-300 hover:bg-slate-800">
              Browse all
            </button>
          </div>
          {myGigs.length === 0 ? (
            <p className="text-slate-400 text-sm">No gigs available right now.</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {myGigs.slice(0, 2).map((gig) => (
                <GigCard
                  key={gig._id}
                  title={gig.title}
                  skills={gig.skills || []}
                  budget={gig.budget?.max ?? "—"}
                  rating={gig.rating || "—"}
                  duration={gig.duration || "Flexible"}
                  author={gig.client?.name || "Client"}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
};

export default Dashboard;
