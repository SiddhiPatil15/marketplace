import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";

const mockTransactions = [
  { id: "TXN001", gig: "Design System Build", client: "TechCorp Ltd", amount: 45000, currency: "₹", status: "completed", method: "Razorpay", date: "May 20, 2026", escrow: false },
  { id: "TXN002", gig: "React Dashboard", client: "StartupX", amount: 28000, currency: "₹", status: "escrow", method: "Stripe", date: "May 18, 2026", escrow: true },
  { id: "TXN003", gig: "API Integration", client: "Nexus Corp", amount: 18500, currency: "₹", status: "pending", method: "Razorpay", date: "May 15, 2026", escrow: false },
  { id: "TXN004", gig: "Mobile App UI", client: "AppVenture", amount: 62000, currency: "₹", status: "completed", method: "Stripe", date: "May 10, 2026", escrow: false },
  { id: "TXN005", gig: "Landing Page", client: "GrowthHQ", amount: 12000, currency: "₹", status: "refunded", method: "Razorpay", date: "May 5, 2026", escrow: false },
];

const statusConfig = {
  completed: { label: "Completed", color: "text-emerald-300", bg: "bg-emerald-500/15" },
  escrow: { label: "In Escrow", color: "text-amber-300", bg: "bg-amber-500/15" },
  pending: { label: "Pending", color: "text-cyan-300", bg: "bg-cyan-500/15" },
  refunded: { label: "Refunded", color: "text-red-300", bg: "bg-red-500/15" },
  processing: { label: "Processing", color: "text-violet-300", bg: "bg-violet-500/15" },
};

function PaymentPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [payMethod, setPayMethod] = useState("razorpay");
  const [cardNum, setCardNum] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [filter, setFilter] = useState("all");

  const totalEarned = mockTransactions.filter(t => t.status === "completed").reduce((sum, t) => sum + t.amount, 0);
  const inEscrow = mockTransactions.filter(t => t.status === "escrow").reduce((sum, t) => sum + t.amount, 0);
  const pending = mockTransactions.filter(t => t.status === "pending").reduce((sum, t) => sum + t.amount, 0);

  const filtered = filter === "all" ? mockTransactions : mockTransactions.filter(t => t.status === filter);

  const formatCard = (val) => {
    return val.replace(/\D/g, "").substring(0, 16).replace(/(.{4})/g, "$1 ").trim();
  };
  const formatExpiry = (val) => {
    const v = val.replace(/\D/g, "").substring(0, 4);
    if (v.length >= 2) return v.substring(0, 2) + "/" + v.substring(2);
    return v;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            { label: "Total Earned", value: `₹${totalEarned.toLocaleString()}`, sub: "All time", icon: "💰", color: "from-emerald-400/10 to-cyan-400/10", border: "border-emerald-400/20" },
            { label: "In Escrow", value: `₹${inEscrow.toLocaleString()}`, sub: "Awaiting release", icon: "🔒", color: "from-amber-400/10 to-orange-400/10", border: "border-amber-400/20" },
            { label: "Pending", value: `₹${pending.toLocaleString()}`, sub: "Processing", icon: "⏳", color: "from-cyan-400/10 to-indigo-400/10", border: "border-cyan-400/20" },
          ].map((card) => (
            <div key={card.label} className={`rounded-[28px] border ${card.border} bg-gradient-to-br ${card.color} p-6 backdrop-blur-sm`}>
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{card.label}</p>
                <span className="text-2xl">{card.icon}</span>
              </div>
              <p className="mt-3 text-3xl font-semibold text-white">{card.value}</p>
              <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 rounded-[20px] border border-white/10 bg-slate-900/70 p-1.5 w-fit">
          {["overview", "checkout", "history"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-[14px] px-5 py-2.5 text-sm font-medium transition capitalize ${
                activeTab === tab
                  ? "bg-gradient-to-r from-cyan-400/20 to-indigo-500/20 text-white border border-cyan-400/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab === "overview" ? "📊 Overview" : tab === "checkout" ? "💳 Checkout" : "📋 History"}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            {/* Escrow Tracker */}
            <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-6">
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/70">Escrow Tracker</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Active Contracts</h2>
              <div className="mt-5 space-y-4">
                {mockTransactions.filter(t => t.status === "escrow" || t.status === "pending").map((txn) => (
                  <div key={txn.id} className="rounded-[24px] border border-white/10 bg-slate-950/60 p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-white">{txn.gig}</p>
                        <p className="text-sm text-slate-400">{txn.client}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-white">{txn.currency}{txn.amount.toLocaleString()}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusConfig[txn.status].bg} ${statusConfig[txn.status].color}`}>
                          {statusConfig[txn.status].label}
                        </span>
                      </div>
                    </div>
                    <div className="mt-4">
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${txn.status === "escrow" ? "bg-amber-400 w-3/4" : "bg-cyan-400 w-1/3"} transition-all`}
                        />
                      </div>
                      <div className="mt-2 flex justify-between text-xs text-slate-500">
                        <span>Payment secured</span>
                        <span>{txn.status === "escrow" ? "Awaiting delivery" : "Awaiting payment"}</span>
                        <span>Released</span>
                      </div>
                    </div>
                    {txn.status === "escrow" && (
                      <button className="mt-3 w-full rounded-2xl border border-emerald-400/30 bg-emerald-500/10 py-2.5 text-sm font-medium text-emerald-300 hover:bg-emerald-500/20 transition">
                        Request Release
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="space-y-5">
              <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/70">Payment Split</p>
                <div className="mt-5 space-y-3">
                  {[
                    { label: "Razorpay", pct: 60, color: "bg-cyan-400" },
                    { label: "Stripe", pct: 35, color: "bg-indigo-400" },
                    { label: "Other", pct: 5, color: "bg-slate-600" },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="text-slate-300">{item.label}</span>
                        <span className="text-slate-400">{item.pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800">
                        <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/70">This Month</p>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  {[
                    { label: "Projects", value: "4" },
                    { label: "Avg Payment", value: "₹36k" },
                    { label: "Platform Fee", value: "₹8.2k" },
                    { label: "Net Earnings", value: "₹1.57L" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-2xl bg-slate-950/60 p-3 text-center">
                      <p className="text-lg font-semibold text-white">{item.value}</p>
                      <p className="text-xs text-slate-500">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "checkout" && (
          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-6">
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/70">Secure Checkout</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Complete Payment</h2>

              <div className="mt-6 space-y-4">
                <p className="text-sm text-slate-400">Choose payment method</p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: "razorpay", label: "Razorpay", icon: "🇮🇳", desc: "UPI, cards, netbanking" },
                    { id: "stripe", label: "Stripe", icon: "💳", desc: "International cards" },
                  ].map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setPayMethod(method.id)}
                      className={`rounded-[20px] border p-4 text-left transition ${
                        payMethod === method.id
                          ? "border-cyan-400/50 bg-cyan-400/10"
                          : "border-white/10 bg-slate-950/60 hover:border-white/20"
                      }`}
                    >
                      <div className="text-2xl">{method.icon}</div>
                      <p className="mt-2 font-semibold text-white">{method.label}</p>
                      <p className="text-xs text-slate-400">{method.desc}</p>
                    </button>
                  ))}
                </div>

                <div className="rounded-[24px] border border-white/10 bg-slate-950/60 p-5 space-y-3">
                  <p className="text-sm text-slate-400">Card details</p>
                  <input
                    className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:border-cyan-400/50 focus:outline-none"
                    placeholder="Card holder name"
                  />
                  <input
                    className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:border-cyan-400/50 focus:outline-none font-mono"
                    placeholder="0000 0000 0000 0000"
                    value={cardNum}
                    onChange={(e) => setCardNum(formatCard(e.target.value))}
                    maxLength={19}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:border-cyan-400/50 focus:outline-none"
                      placeholder="MM/YY"
                      value={expiry}
                      onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                      maxLength={5}
                    />
                    <input
                      className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:border-cyan-400/50 focus:outline-none"
                      placeholder="CVV"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").substring(0, 3))}
                      maxLength={3}
                      type="password"
                    />
                  </div>
                </div>

                <button className="w-full rounded-[20px] bg-gradient-to-r from-cyan-400 to-indigo-500 py-4 font-semibold text-slate-950 transition hover:brightness-110 shadow-lg shadow-cyan-500/20">
                  🔒 Pay ₹28,000 Securely
                </button>
                <p className="text-center text-xs text-slate-500">256-bit SSL encryption · PCI DSS compliant</p>
              </div>
            </div>

            <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-6">
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/70">Order Summary</p>
              <div className="mt-5 space-y-4">
                <div className="rounded-[24px] border border-white/10 bg-slate-950/60 p-4">
                  <p className="font-semibold text-white">React Dashboard</p>
                  <p className="text-sm text-slate-400">StartupX · 2 weeks</p>
                </div>
                <div className="space-y-2.5 text-sm">
                  {[
                    { label: "Project Amount", value: "₹30,000" },
                    { label: "Platform Fee (5%)", value: "−₹1,500" },
                    { label: "GST (18%)", value: "+₹270" },
                  ].map((row) => (
                    <div key={row.label} className="flex justify-between text-slate-300">
                      <span>{row.label}</span><span>{row.value}</span>
                    </div>
                  ))}
                  <div className="border-t border-white/10 pt-2.5 flex justify-between font-semibold text-white">
                    <span>Total</span><span>₹28,770</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-amber-500/10 border border-amber-400/20 p-3">
                  <p className="text-xs font-semibold text-amber-300">🔒 Escrow Protection</p>
                  <p className="mt-1 text-xs text-amber-200/70">Your payment is held securely until you approve the delivered work.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-6">
            <div className="mb-5 flex items-center justify-between gap-4 flex-wrap">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/70">Transaction History</p>
                <h2 className="mt-1 text-xl font-semibold text-white">All Payments</h2>
              </div>
              <div className="flex gap-2 flex-wrap">
                {["all", "completed", "escrow", "pending", "refunded"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`rounded-2xl px-3 py-1.5 text-xs font-medium capitalize transition ${
                      filter === f ? "bg-cyan-400/15 text-cyan-300 border border-cyan-400/30" : "text-slate-400 hover:text-slate-200 border border-white/10"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
                    <th className="pb-3 pr-4">Transaction</th>
                    <th className="pb-3 pr-4">Gig</th>
                    <th className="pb-3 pr-4">Client</th>
                    <th className="pb-3 pr-4">Amount</th>
                    <th className="pb-3 pr-4">Method</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filtered.map((txn) => (
                    <tr key={txn.id} className="hover:bg-white/2 transition">
                      <td className="py-3.5 pr-4 font-mono text-xs text-slate-400">{txn.id}</td>
                      <td className="py-3.5 pr-4 text-white font-medium">{txn.gig}</td>
                      <td className="py-3.5 pr-4 text-slate-300">{txn.client}</td>
                      <td className="py-3.5 pr-4 font-semibold text-white">{txn.currency}{txn.amount.toLocaleString()}</td>
                      <td className="py-3.5 pr-4 text-slate-400">{txn.method}</td>
                      <td className="py-3.5 pr-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusConfig[txn.status].bg} ${statusConfig[txn.status].color}`}>
                          {statusConfig[txn.status].label}
                        </span>
                      </td>
                      <td className="py-3.5 text-slate-400 text-xs">{txn.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default PaymentPage;
