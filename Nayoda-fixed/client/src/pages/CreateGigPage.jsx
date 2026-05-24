import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import DashboardLayout from "../layouts/DashboardLayout";
import Button from "../components/ui/Button";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function CreateGigPage() {
  const { user, token } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Web Development");
  const [skills, setSkills] = useState("");
  const [minBudget, setMinBudget] = useState(1000);
  const [maxBudget, setMaxBudget] = useState(5000);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!user) return;
    if (user.role !== "client") {
      navigate("/dashboard", { replace: true });
    }
  }, [user]);

  const showToast = (message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast("Title and description are required.", true);
      return;
    }
    if (minBudget <= 0 || maxBudget <= 0 || minBudget > maxBudget) {
      showToast("Please enter a valid budget range.", true);
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        `${API_URL}/gigs`,
        {
          title: title.trim(),
          description: description.trim(),
          category,
          skills: skills
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean),
          budget: { min: Number(minBudget), max: Number(maxBudget) },
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data?.success) {
        showToast("Gig posted successfully!");
        navigate("/proposals");
      } else {
        showToast(res.data?.message || "Unable to create gig.", true);
      }
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.message || "Failed to create gig.", true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 rounded-2xl px-5 py-3 text-sm font-semibold shadow-2xl ${toast.isError ? "bg-red-600 text-white" : "bg-emerald-600 text-white"}`}>
          {toast.message}
        </div>
      )}

      <div className="mx-auto max-w-4xl space-y-8 rounded-[32px] border border-white/10 bg-slate-900/70 p-8 shadow-[0_30px_80px_-50px_rgba(15,23,42,0.9)]">
        <div className="space-y-3">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">Post a new gig</p>
          <h1 className="text-3xl font-semibold text-white">Create a project for freelancers</h1>
          <p className="max-w-2xl text-slate-400">Share your scope, budget, and requirements so freelancers can send proposals.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <label className="block text-left space-y-2 text-slate-300">
              <span className="text-sm font-medium text-slate-300/80">Gig title</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Build a responsive SaaS landing page"
                className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/70 px-4 py-3 text-slate-100 transition duration-300 placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
              />
            </label>

            <label className="block text-left space-y-2 text-slate-300">
              <span className="text-sm font-medium text-slate-300/80">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/70 px-4 py-3 text-slate-100 transition duration-300 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
              >
                <option>Web Development</option>
                <option>Design</option>
                <option>Marketing</option>
                <option>Product</option>
                <option>AI / ML</option>
                <option>Finance</option>
              </select>
            </label>
          </div>

          <label className="block text-left space-y-2 text-slate-300">
            <span className="text-sm font-medium text-slate-300/80">Description</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the work, deliverables, and timeline for freelancers."
              rows={6}
              className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/70 px-4 py-3 text-slate-100 transition duration-300 placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
            />
          </label>

          <div className="grid gap-6 lg:grid-cols-2">
            <label className="block text-left space-y-2 text-slate-300">
              <span className="text-sm font-medium text-slate-300/80">Skills needed</span>
              <input
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. React, Tailwind, Figma"
                className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/70 px-4 py-3 text-slate-100 transition duration-300 placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
              />
            </label>

            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block text-left space-y-2 text-slate-300">
                <span className="text-sm font-medium text-slate-300/80">Min budget</span>
                <input
                  type="number"
                  value={minBudget}
                  onChange={(e) => setMinBudget(e.target.value)}
                  min={0}
                  className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/70 px-4 py-3 text-slate-100 transition duration-300 placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                />
              </label>

              <label className="block text-left space-y-2 text-slate-300">
                <span className="text-sm font-medium text-slate-300/80">Max budget</span>
                <input
                  type="number"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  min={0}
                  className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/70 px-4 py-3 text-slate-100 transition duration-300 placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-400">Your gig will be posted immediately and freelancers can send proposals.</p>
            </div>
            <Button type="submit" variant="solid" className="px-6 py-3">
              {loading ? "Posting…" : "Post Gig"}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

export default CreateGigPage;
