import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../store/slices/authSlice";
import { useNavigate, Link } from "react-router-dom";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "freelancer" });

  const handleChange = (e) => {

    setFormData({

      ...formData,

      [e.target.name]: e.target.value,

    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    const result = await dispatch(
      registerUser(formData)
    );

    if (result.meta.requestStatus === "fulfilled") {

      navigate("/dashboard");

    }

  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-6 py-12">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 rounded-[40px] border border-white/10 bg-slate-900/80 p-8 shadow-[0_30px_120px_-60px_rgba(15,23,42,0.9)] backdrop-blur-xl lg:p-14">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div className="space-y-4">
            <span className="inline-flex rounded-full border border-emerald-400/15 bg-slate-900/70 px-4 py-1 text-sm font-semibold text-emerald-200 shadow-[0_10px_30px_-20px_rgba(16,185,129,0.45)]">
              Register as Freelancer or Client
            </span>
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-emerald-300/70">Create account</p>
              <h1 className="mt-3 text-4xl font-semibold text-white">Build your professional profile</h1>
              <p className="mt-4 max-w-xl text-slate-400">
                Join the platform to post jobs or pitch project proposals with a premium SaaS dashboard tailored for startups.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
                <p className="text-sm text-slate-500">Verified network</p>
                <p className="mt-2 text-lg font-semibold text-white">Trusted by top startups</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
                <p className="text-sm text-slate-500">Smooth onboarding</p>
                <p className="mt-2 text-lg font-semibold text-white">Fast registration flow</p>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-slate-950/90 p-8 shadow-[0_25px_70px_-40px_rgba(15,23,42,0.9)]">
            <div className="mb-8 space-y-3">
              <p className="text-sm uppercase tracking-[0.3em] text-emerald-300/80">Sign up</p>
              <h2 className="text-3xl font-semibold text-white">Create your account</h2>
              <p className="text-sm text-slate-400">Choose your role and unlock the full SaaS experience.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input label="Full name" name="name" type="text" value={formData.name} onChange={handleChange} placeholder="Alex Morgan" />
              <Input label="Email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="hello@startup.com" />
              <Input label="Password" name="password" type="password" value={formData.password} onChange={handleChange} placeholder="●●●●●●●●" />
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="rounded-3xl border border-white/10 bg-slate-900/70 p-4 text-sm text-slate-300 transition hover:border-cyan-400/40">
                  <input className="mr-2 leading-tight" type="radio" name="role" value="freelancer" checked={formData.role === "freelancer"} onChange={handleChange} />
                  Freelancer
                </label>
                <label className="rounded-3xl border border-white/10 bg-slate-900/70 p-4 text-sm text-slate-300 transition hover:border-cyan-400/40">
                  <input className="mr-2 leading-tight" type="radio" name="role" value="client" checked={formData.role === "client"} onChange={handleChange} />
                  Client
                </label>
              </div>
              {error && <p className="text-sm text-rose-400">{error}</p>}
              <Button type="submit" disabled={isLoading} className="w-full py-4">
                {isLoading ? "Creating account..." : "Register"}
              </Button>
            </form>
            <div className="mt-6 border-t border-white/10 pt-6 text-center text-sm text-slate-500">
              Already have an account? <Link to="/login" className="text-cyan-300 hover:text-white">Login</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;