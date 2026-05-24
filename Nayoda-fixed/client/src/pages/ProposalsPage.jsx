import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import DashboardLayout from "../layouts/DashboardLayout";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const statusColor = {
  pending: "bg-amber-500/15 text-amber-300",
  accepted: "bg-emerald-500/15 text-emerald-300",
  rejected: "bg-red-500/15 text-red-300",
};

function ProposalsPage() {
  const { user, token } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [myGigs, setMyGigs] = useState([]);
  const [selectedGig, setSelectedGig] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [loadingGigs, setLoadingGigs] = useState(true);
  const [loadingProposals, setLoadingProposals] = useState(false);
  const [accepting, setAccepting] = useState(null);
  const [toast, setToast] = useState("");

  const authHeaders = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (!user) return;
    if (user.role !== "client") {
      navigate("/dashboard");
      return;
    }
    loadMyGigs();
  }, [user]);

  const loadMyGigs = async () => {
    setLoadingGigs(true);
    try {
      const res = await axios.get(`${API_URL}/gigs?client=${user.id || user._id}`, { headers: authHeaders });
      const gigs = res.data.gigs || [];
      setMyGigs(gigs);
      if (gigs.length > 0) {
        setSelectedGig(gigs[0]);
        loadProposals(gigs[0]._id);
      }
    } catch (e) { console.error(e); }
    setLoadingGigs(false);
  };

  const loadProposals = async (gigId) => {
    setLoadingProposals(true);
    try {
      const res = await axios.get(`${API_URL}/proposals/gig/${gigId}`, { headers: authHeaders });
      setProposals(res.data.proposals || []);
    } catch (e) { console.error(e); }
    setLoadingProposals(false);
  };

  const handleSelectGig = (gig) => {
    setSelectedGig(gig);
    loadProposals(gig._id);
  };

  const acceptProposal = async (proposalId) => {
    setAccepting(proposalId);
    try {
      await axios.put(
        `${API_URL}/proposals/accept/${proposalId}`,
        {},
        { headers: authHeaders }
      );
      setProposals(prev =>
        prev.map(p =>
          p._id === proposalId
            ? { ...p, status: "accepted" }
            : p.status === "pending" ? { ...p, status: "rejected" } : p
        )
      );
      // Refresh the gig status
      setMyGigs(prev => prev.map(g => g._id === selectedGig._id ? { ...g, status: "in_progress" } : g));
      setSelectedGig(prev => ({ ...prev, status: "in_progress" }));
      showToast("Proposal accepted! A chat has been created.");
    } catch (e) {
      showToast("Failed to accept proposal. Please try again.", true);
    }
    setAccepting(null);
  };

  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(""), 3500);
  };

  return (
    <DashboardLayout>
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 rounded-2xl px-5 py-3 text-sm font-semibold shadow-2xl ${toast.isError ? "bg-red-600 text-white" : "bg-emerald-600 text-white"}`}>
          {toast.msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* LEFT: My Gigs list */}
        <div className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5">
          <p className="mb-4 text-xs uppercase tracking-[0.3em] text-cyan-300/70">My Posted Gigs</p>

          {loadingGigs ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-16 rounded-2xl bg-slate-800/60 animate-pulse" />)}
            </div>
          ) : myGigs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
              <p className="text-slate-400 text-sm">No gigs posted yet</p>
              <button
                onClick={() => navigate("/gigs/create")}
                className="mt-3 rounded-xl bg-cyan-500/15 px-4 py-2 text-xs text-cyan-300"
              >
                Post a Gig
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {myGigs.map(gig => (
                <button
                  key={gig._id}
                  onClick={() => handleSelectGig(gig)}
                  className={`w-full rounded-2xl p-4 text-left transition ${
                    selectedGig?._id === gig._id
                      ? "bg-cyan-400/10 border border-cyan-400/20"
                      : "hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <p className="font-semibold text-white text-sm line-clamp-2">{gig.title}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${
                      gig.status === "open" ? "bg-cyan-500/15 text-cyan-300" :
                      gig.status === "in_progress" ? "bg-amber-500/15 text-amber-300" :
                      "bg-emerald-500/15 text-emerald-300"
                    }`}>{gig.status}</span>
                    <span className="text-xs text-slate-500">{gig.proposals?.length || 0} proposals</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: Proposals for selected gig */}
        <div className="rounded-[28px] border border-white/10 bg-slate-900/70 p-6">
          {!selectedGig ? (
            <div className="flex h-40 items-center justify-center text-slate-400">
              Select a gig to view proposals
            </div>
          ) : (
            <>
              <div className="mb-6">
                <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/70">Proposals for</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">{selectedGig.title}</h2>
                <div className="mt-2 flex items-center gap-3 text-sm text-slate-400">
                  <span>Budget: ₹{selectedGig.budget?.min}–₹{selectedGig.budget?.max}</span>
                  <span>·</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs ${
                    selectedGig.status === "open" ? "bg-cyan-500/15 text-cyan-300" :
                    selectedGig.status === "in_progress" ? "bg-amber-500/15 text-amber-300" :
                    "bg-emerald-500/15 text-emerald-300"
                  }`}>{selectedGig.status}</span>
                </div>
              </div>

              {loadingProposals ? (
                <div className="space-y-4">
                  {[1, 2].map(i => <div key={i} className="h-32 rounded-2xl bg-slate-800/60 animate-pulse" />)}
                </div>
              ) : proposals.length === 0 ? (
                <div className="rounded-[24px] border border-dashed border-white/10 bg-slate-950/40 p-14 text-center">
                  <p className="text-4xl">📭</p>
                  <h3 className="mt-4 text-xl font-semibold text-white">No Proposals Yet</h3>
                  <p className="mt-2 text-slate-400 text-sm">Freelancers haven't applied to this gig yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {proposals.map(proposal => (
                    <div
                      key={proposal._id}
                      className={`rounded-[24px] border p-6 transition ${
                        proposal.status === "accepted"
                          ? "border-emerald-400/20 bg-emerald-500/5"
                          : "border-white/10 bg-slate-950/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 text-lg font-bold text-cyan-200">
                            {proposal.freelancer?.name?.charAt(0).toUpperCase() || "F"}
                          </div>
                          <div>
                            <h3 className="font-semibold text-white">{proposal.freelancer?.name || "Freelancer"}</h3>
                            <p className="text-xs text-slate-400">{proposal.freelancer?.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor[proposal.status] || "bg-slate-700/50 text-slate-300"}`}>
                            {proposal.status}
                          </span>
                          <span className="rounded-full bg-slate-800 px-3 py-1 text-sm font-semibold text-white">
                            ₹{proposal.bidAmount}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4">
                        <p className="text-xs uppercase tracking-wider text-slate-500">Cover Letter</p>
                        <p className="mt-2 leading-7 text-slate-300 text-sm">{proposal.coverLetter}</p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span className="rounded-xl bg-slate-800/60 px-3 py-1.5 text-xs text-slate-300">
                            ⏱ {proposal.deliveryTime} days
                          </span>
                          <span className="text-xs text-slate-500">
                            {new Date(proposal.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        {selectedGig.status === "open" && proposal.status === "pending" && (
                          <button
                            onClick={() => acceptProposal(proposal._id)}
                            disabled={accepting === proposal._id}
                            className="rounded-2xl bg-gradient-to-r from-emerald-500 to-green-400 px-6 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
                          >
                            {accepting === proposal._id ? "Accepting…" : "Accept Proposal"}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default ProposalsPage;
