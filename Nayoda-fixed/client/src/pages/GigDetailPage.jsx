import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";

import Navbar from "../components/Navbar";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";

function GigDetailPage() {

  const { id } = useParams();

  const { user } = useSelector((state) => state.auth);

  const [gig, setGig] = useState(null);

  const [coverLetter, setCoverLetter] = useState("");
  const [bidAmount, setBidAmount] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");

  useEffect(() => {

    fetchGig();

  }, [id]);

  const fetchGig = async () => {

    try {

      const response = await axios.get(
        `http://localhost:5000/api/gigs/${id}`
      );

      setGig(response.data.gig);

    } catch (error) {

      console.log(error);

    }

  };

  const submitProposal = async () => {

    try {

      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/proposals",
        {
          gig: id,
          coverLetter,
          bidAmount,
          deliveryTime,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Proposal Submitted Successfully");

      setCoverLetter("");
      setBidAmount("");
      setDeliveryTime("");

      fetchGig();

    } catch (error) {

      console.log(error);

      alert("Error submitting proposal");

    }

  };

  const acceptProposal = async (proposalId) => {

    try {

      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/proposals/accept/${proposalId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Proposal Accepted Successfully");

      fetchGig();

    } catch (error) {

      console.log(error);

      alert("Error accepting proposal");

    }

  };

  if (!gig) {

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        Loading...
      </div>
    );

  }

  return (

    <div className="min-h-screen bg-slate-950 text-slate-100">

      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-12 lg:px-10">

        <div className="grid gap-8 xl:grid-cols-[2fr_1fr]">

          {/* LEFT SIDE */}
          <section className="rounded-[32px] border border-white/10 bg-slate-900/80 p-8 shadow-[0_30px_90px_-50px_rgba(15,23,42,0.9)]">

            <div className="flex items-center justify-between gap-4">

              <div>

                <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">
                  Gig Detail
                </p>

                <h1 className="mt-3 text-4xl font-semibold text-white">
                  {gig.title}
                </h1>

              </div>

              <Badge>
                {gig.status}
              </Badge>

            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">

              <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5">

                <p className="text-sm text-slate-400">
                  Budget
                </p>

                <p className="mt-2 text-2xl font-semibold text-white">
                  ₹{gig.budget.min} - ₹{gig.budget.max}
                </p>

              </div>

              <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5">

                <p className="text-sm text-slate-400">
                  Experience Level
                </p>

                <p className="mt-2 text-2xl font-semibold text-white">
                  {gig.experienceLevel}
                </p>

              </div>

            </div>

            <div className="mt-8 space-y-8">

              <div>

                <h2 className="text-2xl font-semibold text-white">
                  Project Brief
                </h2>

                <p className="mt-4 leading-8 text-slate-300">
                  {gig.description}
                </p>

              </div>

              <div>

                <h2 className="text-2xl font-semibold text-white">
                  Skills Required
                </h2>

                <div className="mt-4 flex flex-wrap gap-3">

                  {
                    gig.skills.map((skill, index) => (
                      <Badge key={index}>
                        {skill}
                      </Badge>
                    ))
                  }

                </div>

              </div>

              <div>

                <h2 className="text-2xl font-semibold text-white">
                  Category
                </h2>

                <p className="mt-4 text-slate-300">
                  {gig.category}
                </p>

              </div>

            </div>

          </section>

          {/* RIGHT SIDE */}
          <aside className="space-y-6">

            {/* CLIENT CARD */}
            <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-slate-900/80 p-8 shadow-[0_30px_90px_-50px_rgba(15,23,42,0.9)] backdrop-blur-xl">

              <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-cyan-500/10 blur-3xl" />

              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">
                Client
              </p>

              <div className="mt-6 flex items-center gap-4">

                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 text-2xl font-bold text-white shadow-lg">

                  {
                    gig.client?.name
                      ? gig.client.name.charAt(0).toUpperCase()
                      : "U"
                  }

                </div>

                <div>

                  <h3 className="text-xl font-semibold text-white">
                    {
                      gig.client?.name || "Unknown User"
                    }
                  </h3>

                  <p className="mt-1 text-sm text-slate-400">
                    Project Owner
                  </p>

                </div>

              </div>

            </div>

            {/* APPLY PROPOSAL */}
            {
              user?.role === "freelancer" &&
              gig?.status === "open" && (
                <div className="rounded-[32px] border border-white/10 bg-slate-900/80 p-8 shadow-[0_30px_90px_-50px_rgba(15,23,42,0.9)]">

                  <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">
                    Submit Proposal
                  </p>

                  <div className="mt-8 space-y-5">

                    <textarea
                      placeholder="Cover Letter"
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      rows={5}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/80 p-4 text-white outline-none"
                    />

                    <input
                      type="number"
                      placeholder="Bid Amount"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/80 p-4 text-white outline-none"
                    />

                    <input
                      type="number"
                      placeholder="Delivery Time"
                      value={deliveryTime}
                      onChange={(e) => setDeliveryTime(e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/80 p-4 text-white outline-none"
                    />

                  </div>

                  <Button
                    className="mt-8 w-full rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 py-4 text-lg font-semibold text-white"
                    onClick={submitProposal}
                  >
                    Apply Now
                  </Button>

                </div>
              )
            }

            {/* PROPOSALS */}
            <div className="rounded-[32px] border border-white/10 bg-slate-900/80 p-8 shadow-[0_30px_90px_-50px_rgba(15,23,42,0.9)]">

              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">
                Freelancer Proposals
              </p>

              <div className="mt-8 space-y-5">

                {
                  gig.proposals && gig.proposals.length > 0 ? (

                    gig.proposals.map((proposal) => (

                      <div
                        key={proposal._id}
                        className="rounded-3xl border border-white/10 bg-slate-950/60 p-6"
                      >

                        <div className="flex items-center justify-between">

                          <div>

                            <h3 className="text-lg font-semibold text-white">
                              {
                                proposal.freelancer?.name || "Freelancer"
                              }
                            </h3>

                            <p className="text-sm text-slate-400">
                              {
                                proposal.freelancer?.email
                              }
                            </p>

                          </div>

                          <Badge>
                            ₹{proposal.bidAmount}
                          </Badge>

                        </div>

                        <div className="mt-5">

                          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
                            Cover Letter
                          </p>

                          <p className="mt-3 leading-7 text-slate-300">
                            {proposal.coverLetter}
                          </p>

                        </div>

                        <div className="mt-5 flex items-center justify-between gap-3">

                          <div className="flex items-center gap-3">

                            <Badge>
                              {proposal.deliveryTime} Days
                            </Badge>

                            <Badge>
                              {proposal.status}
                            </Badge>

                          </div>

                          {
                            user?.role === "client" &&
                            gig?.status === "open" &&
                            proposal?.status === "pending" && (
                              <button
                                onClick={() => acceptProposal(proposal._id)}
                                className="rounded-2xl bg-gradient-to-r from-emerald-500 to-green-400 px-5 py-2 text-sm font-semibold text-white transition hover:scale-105"
                              >
                                Accept
                              </button>
                            )
                          }

                        </div>

                      </div>

                    ))

                  ) : (

                    <div className="rounded-3xl border border-dashed border-white/10 bg-slate-950/40 p-10 text-center">

                      <h3 className="text-xl font-semibold text-white">
                        No Proposals Yet
                      </h3>

                      <p className="mt-3 leading-7 text-slate-400">
                        Be the first freelancer to apply.
                      </p>

                    </div>

                  )
                }

              </div>

            </div>

          </aside>

        </div>

      </main>

    </div>

  );

}

export default GigDetailPage;