import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const statusBadge = {
  active: "bg-emerald-500/15 text-emerald-300",
  suspended: "bg-red-500/15 text-red-300",
  banned: "bg-red-500/25 text-red-200",
  open: "bg-cyan-500/15 text-cyan-300",
  in_progress: "bg-amber-500/15 text-amber-300",
  completed: "bg-emerald-500/15 text-emerald-300",
  disputed: "bg-red-500/15 text-red-300",
  under_review: "bg-violet-500/15 text-violet-300",
  resolved: "bg-emerald-500/15 text-emerald-300",
  released: "bg-emerald-500/15 text-emerald-300",
  escrow: "bg-amber-500/15 text-amber-300",
  refunded: "bg-red-500/15 text-red-300",
  pending: "bg-slate-500/15 text-slate-300",
};

function AdminPanel() {
  const { user, token } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [tab, setTab] = useState("dashboard");

  // Real data states
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentDisputes, setRecentDisputes] = useState([]);
  const [users, setUsers] = useState([]);
  const [gigs, setGigs] = useState([]);
  const [payments, setPayments] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [notifyUserId, setNotifyUserId] = useState("");
  const [notifyTitle, setNotifyTitle] = useState("");
  const [notifyMsg, setNotifyMsg] = useState("");
  const [notifySuccess, setNotifySuccess] = useState("");

  const authHeaders = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/dashboard");
      return;
    }
    loadDashboard();
  }, [user]);

  useEffect(() => {
    if (tab === "users") loadUsers();
    else if (tab === "gigs") loadGigs();
    else if (tab === "payments") loadPayments();
    else if (tab === "disputes") loadDisputes();
  }, [tab]);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/admin/dashboard`, { headers: authHeaders });
      setStats(res.data.dashboard.stats);
      setRecentUsers(res.data.dashboard.recentUsers || []);
      setRecentDisputes(res.data.dashboard.recentDisputes || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/admin/users`, { headers: authHeaders });
      setUsers(res.data.users || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const loadGigs = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/admin/gigs`, { headers: authHeaders });
      setGigs(res.data.gigs || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const loadPayments = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/admin/payments`, { headers: authHeaders });
      setPayments(res.data.payments || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const loadDisputes = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/admin/disputes`, { headers: authHeaders });
      setDisputes(res.data.disputes || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const suspendUser = async (id, currentStatus) => {
    const newStatus = currentStatus === "suspended" ? "active" : "suspended";
    try {
      await axios.put(`${API_URL}/admin/users/${id}/status`, { status: newStatus }, { headers: authHeaders });
      setUsers(prev => prev.map(u => u._id === id ? { ...u, status: newStatus } : u));
    } catch (e) { alert("Failed to update user status"); }
  };

  const resolveDispute = async (id) => {
    try {
      await axios.put(`${API_URL}/admin/disputes/${id}/resolve`, { resolution: "Resolved by admin", favorOf: "raisedBy" }, { headers: authHeaders });
      setDisputes(prev => prev.map(d => d._id === id ? { ...d, status: "resolved" } : d));
    } catch (e) { alert("Failed to resolve dispute"); }
  };

  const sendNotification = async () => {
    if (!notifyUserId || !notifyTitle || !notifyMsg) return alert("Fill all fields");
    try {
      await axios.post(`${API_URL}/admin/notify`, { userId: notifyUserId, title: notifyTitle, message: notifyMsg }, { headers: authHeaders });
      setNotifySuccess("Notification sent!");
      setNotifyTitle(""); setNotifyMsg("");
      setTimeout(() => setNotifySuccess(""), 3000);
    } catch (e) { alert("Failed to send notification"); }
  };

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  const openDisputes = disputes.filter(d => d.status === "open").length;

  if (!user || user.role !== "admin") return null;

  return (
    <div className="min-h-screen text-slate-100" style={{ background: "radial-gradient(circle at top, rgba(56,189,248,0.07), transparent 25%), #050816" }}>
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[260px_1fr]">
        {/* Sidebar */}
        <aside className="border-r border-white/10 bg-slate-950/95 px-5 py-7 backdrop-blur-xl">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 text-white shadow-lg">
              <span className="text-lg font-bold">⚙</span>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-orange-300/80">Admin</p>
              <p className="text-xl font-semibold text-white">Control Panel</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {[
              { id: "dashboard", label: "Dashboard", icon: "📊" },
              { id: "users", label: "Users", icon: "👥" },
              { id: "gigs", label: "Gigs", icon: "💼" },
              { id: "payments", label: "Payments", icon: "💰" },
              { id: "disputes", label: "Disputes", icon: "⚠️", badge: openDisputes },
              { id: "notify", label: "Send Notification", icon: "🔔" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm transition ${
                  tab === item.id ? "bg-orange-500/15 text-orange-200 border border-orange-400/20" : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5"><span>{item.icon}</span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">{item.badge}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="mt-6 border-t border-white/10 pt-6">
            <button
              onClick={() => navigate("/dashboard")}
              className="flex w-full items-center gap-2.5 rounded-2xl px-4 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white"
            >
              ← Back to Dashboard
            </button>
          </div>

          <div className="mt-4 rounded-[20px] border border-white/10 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-500 uppercase tracking-wider">Admin</p>
            <p className="mt-2 font-semibold text-white">{user?.name}</p>
            <p className="text-xs text-orange-400">Administrator</p>
          </div>
        </aside>

        {/* Main content */}
        <main className="overflow-auto p-6 lg:p-8">
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="h-8 w-8 rounded-full border-4 border-orange-400 border-t-transparent animate-spin" />
            </div>
          )}

          {/* DASHBOARD TAB */}
          {!loading && tab === "dashboard" && (
            <div className="space-y-8">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-orange-300/70">Overview</p>
                <h1 className="mt-2 text-3xl font-semibold text-white">Admin Dashboard</h1>
                <p className="mt-1 text-sm text-slate-400">Real-time platform statistics</p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
                {[
                  { label: "Total Users", value: stats?.totalUsers ?? "—", icon: "👥", color: "cyan" },
                  { label: "Total Gigs", value: stats?.totalGigs ?? "—", icon: "💼", color: "violet" },
                  { label: "Payments Done", value: stats?.totalPayments ?? "—", icon: "💳", color: "emerald" },
                  { label: "Open Disputes", value: stats?.openDisputes ?? "—", icon: "⚠️", color: "red" },
                  { label: "Platform Revenue", value: stats ? `₹${stats.platformRevenue?.toLocaleString()}` : "—", icon: "💰", color: "amber" },
                ].map((s) => (
                  <div key={s.label} className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5">
                    <p className="text-2xl">{s.icon}</p>
                    <p className="mt-3 text-2xl font-bold text-white">{s.value}</p>
                    <p className="mt-1 text-xs text-slate-400">{s.label}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-[28px] border border-white/10 bg-slate-900/70 p-6">
                  <p className="mb-4 text-sm uppercase tracking-[0.3em] text-orange-300/70">Recent Users</p>
                  {recentUsers.length === 0 ? <p className="text-slate-400 text-sm">No users yet</p> : (
                    <div className="space-y-3">
                      {recentUsers.map(u => (
                        <div key={u._id} className="flex items-center justify-between rounded-2xl bg-slate-950/60 px-4 py-3">
                          <div>
                            <p className="font-semibold text-white">{u.name}</p>
                            <p className="text-xs text-slate-400">{u.email}</p>
                          </div>
                          <span className={`rounded-full px-3 py-1 text-xs ${statusBadge[u.role] || "bg-slate-700 text-slate-300"}`}>{u.role}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-[28px] border border-white/10 bg-slate-900/70 p-6">
                  <p className="mb-4 text-sm uppercase tracking-[0.3em] text-orange-300/70">Recent Disputes</p>
                  {recentDisputes.length === 0 ? <p className="text-slate-400 text-sm">No open disputes</p> : (
                    <div className="space-y-3">
                      {recentDisputes.map(d => (
                        <div key={d._id} className="rounded-2xl bg-slate-950/60 px-4 py-3">
                          <p className="font-semibold text-white">{d.gig?.title || "Unknown Gig"}</p>
                          <p className="text-xs text-slate-400">By: {d.raisedBy?.name}</p>
                          <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs ${statusBadge[d.status]}`}>{d.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* USERS TAB */}
          {!loading && tab === "users" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-orange-300/70">Management</p>
                  <h1 className="mt-2 text-3xl font-semibold text-white">Users</h1>
                </div>
                <input
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  placeholder="Search by name or email…"
                  className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 w-64"
                />
              </div>

              <div className="rounded-[28px] border border-white/10 bg-slate-900/70 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-4">Name</th>
                      <th className="px-5 py-4">Email</th>
                      <th className="px-5 py-4">Role</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Joined</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length === 0 ? (
                      <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-400">No users found</td></tr>
                    ) : filteredUsers.map((u) => (
                      <tr key={u._id} className="border-b border-white/5 hover:bg-white/3">
                        <td className="px-5 py-4 font-medium text-white">{u.name}</td>
                        <td className="px-5 py-4 text-slate-300">{u.email}</td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs ${statusBadge[u.role] || "bg-slate-700 text-slate-300"}`}>{u.role}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs ${statusBadge[u.status || "active"]}`}>{u.status || "active"}</span>
                        </td>
                        <td className="px-5 py-4 text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td className="px-5 py-4">
                          {u.role !== "admin" && (
                            <button
                              onClick={() => suspendUser(u._id, u.status)}
                              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                                u.status === "suspended"
                                  ? "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                                  : "bg-red-500/20 text-red-300 hover:bg-red-500/30"
                              }`}
                            >
                              {u.status === "suspended" ? "Activate" : "Suspend"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* GIGS TAB */}
          {!loading && tab === "gigs" && (
            <div className="space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-orange-300/70">Management</p>
                <h1 className="mt-2 text-3xl font-semibold text-white">All Gigs</h1>
              </div>
              <div className="rounded-[28px] border border-white/10 bg-slate-900/70 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-4">Title</th>
                      <th className="px-5 py-4">Client</th>
                      <th className="px-5 py-4">Budget</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Proposals</th>
                      <th className="px-5 py-4">Posted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gigs.length === 0 ? (
                      <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-400">No gigs found</td></tr>
                    ) : gigs.map((g) => (
                      <tr key={g._id} className="border-b border-white/5 hover:bg-white/3">
                        <td className="px-5 py-4 font-medium text-white">{g.title}</td>
                        <td className="px-5 py-4 text-slate-300">{g.client?.name || "—"}</td>
                        <td className="px-5 py-4 text-slate-300">₹{g.budget?.min}–₹{g.budget?.max}</td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs ${statusBadge[g.status] || "bg-slate-700 text-slate-300"}`}>{g.status}</span>
                        </td>
                        <td className="px-5 py-4 text-slate-300">{g.proposals?.length || 0}</td>
                        <td className="px-5 py-4 text-slate-400">{new Date(g.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PAYMENTS TAB */}
          {!loading && tab === "payments" && (
            <div className="space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-orange-300/70">Finance</p>
                <h1 className="mt-2 text-3xl font-semibold text-white">Payments</h1>
              </div>
              <div className="rounded-[28px] border border-white/10 bg-slate-900/70 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-4">Gig</th>
                      <th className="px-5 py-4">Client</th>
                      <th className="px-5 py-4">Freelancer</th>
                      <th className="px-5 py-4">Amount</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.length === 0 ? (
                      <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-400">No payments found</td></tr>
                    ) : payments.map((p) => (
                      <tr key={p._id} className="border-b border-white/5 hover:bg-white/3">
                        <td className="px-5 py-4 font-medium text-white">{p.gig?.title || "—"}</td>
                        <td className="px-5 py-4 text-slate-300">{p.client?.name || "—"}</td>
                        <td className="px-5 py-4 text-slate-300">{p.freelancer?.name || "—"}</td>
                        <td className="px-5 py-4 text-slate-300">₹{p.amount?.toLocaleString()}</td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs ${statusBadge[p.status] || "bg-slate-700 text-slate-300"}`}>{p.status}</span>
                        </td>
                        <td className="px-5 py-4 text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* DISPUTES TAB */}
          {!loading && tab === "disputes" && (
            <div className="space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-orange-300/70">Resolution</p>
                <h1 className="mt-2 text-3xl font-semibold text-white">Disputes</h1>
              </div>
              <div className="space-y-4">
                {disputes.length === 0 ? (
                  <div className="rounded-[28px] border border-dashed border-white/10 bg-slate-900/40 p-12 text-center text-slate-400">No disputes found</div>
                ) : disputes.map((d) => (
                  <div key={d._id} className="rounded-[24px] border border-white/10 bg-slate-900/70 p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-semibold text-white">{d.gig?.title || "Unknown Gig"}</h3>
                          <span className={`rounded-full px-2.5 py-1 text-xs ${statusBadge[d.status]}`}>{d.status}</span>
                        </div>
                        <p className="mt-2 text-sm text-slate-400">
                          Raised by: <span className="text-slate-200">{d.raisedBy?.name}</span>
                          {" · "}Against: <span className="text-slate-200">{d.raisedAgainst?.name}</span>
                        </p>
                        <p className="mt-2 text-sm text-slate-300">{d.reason}</p>
                        <p className="mt-1 text-xs text-slate-500">{new Date(d.createdAt).toLocaleDateString()}</p>
                      </div>
                      {d.status !== "resolved" && (
                        <button
                          onClick={() => resolveDispute(d._id)}
                          className="rounded-2xl bg-emerald-500/20 px-4 py-2 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/30 transition shrink-0"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SEND NOTIFICATION TAB */}
          {!loading && tab === "notify" && (
            <div className="space-y-6 max-w-xl">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-orange-300/70">Messaging</p>
                <h1 className="mt-2 text-3xl font-semibold text-white">Send Notification</h1>
              </div>
              <div className="rounded-[28px] border border-white/10 bg-slate-900/70 p-6 space-y-5">
                <div>
                  <label className="text-xs uppercase tracking-wider text-slate-500">User ID</label>
                  <input
                    value={notifyUserId}
                    onChange={e => setNotifyUserId(e.target.value)}
                    placeholder="Paste user _id from Users tab"
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-slate-500">Title</label>
                  <input
                    value={notifyTitle}
                    onChange={e => setNotifyTitle(e.target.value)}
                    placeholder="Notification title"
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-slate-500">Message</label>
                  <textarea
                    value={notifyMsg}
                    onChange={e => setNotifyMsg(e.target.value)}
                    rows={4}
                    placeholder="Notification message"
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 resize-none"
                  />
                </div>
                <button
                  onClick={sendNotification}
                  className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 py-3 text-sm font-semibold text-white transition hover:brightness-110"
                >
                  Send Notification
                </button>
                {notifySuccess && <p className="text-emerald-400 text-sm text-center">{notifySuccess}</p>}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default AdminPanel;
