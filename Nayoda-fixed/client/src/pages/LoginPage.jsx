import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../store/slices/authSlice";
import { useNavigate, Link } from "react-router-dom";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(loginUser(formData));
    if (result.meta.requestStatus === "fulfilled") {
      navigate("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-6 py-12">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 rounded-[40px] border border-white/10 bg-slate-900/80 p-8 shadow-[0_30px_120px_-60px_rgba(15,23,42,0.9)] backdrop-blur-xl lg:p-14">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div className="space-y-4">
            <span className="inline-flex rounded-full border border-cyan-400/15 bg-slate-900/70 px-4 py-1 text-sm font-semibold text-cyan-200 shadow-[0_10px_30px_-20px_rgba(56,189,248,0.55)]">
              Welcome back to Freelance Flow
            </span>
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/70">Login</p>
              <h1 className="mt-3 text-4xl font-semibold text-white">Access your freelancer dashboard</h1>
              <p className="mt-4 max-w-xl text-slate-400">
                Securely sign in to manage proposals, messages, payments, and analytics from one premium workspace.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
                <p className="text-sm text-slate-500">Instant chat</p>
                <p className="mt-2 text-lg font-semibold text-white">Connect with clients in seconds</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
                <p className="text-sm text-slate-500">Verified talent</p>
                <p className="mt-2 text-lg font-semibold text-white">Hire only trusted freelancers</p>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-slate-950/90 p-8 shadow-[0_25px_70px_-40px_rgba(15,23,42,0.9)]">
            <div className="mb-8 space-y-3">
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">Sign in</p>
              <h2 className="text-3xl font-semibold text-white">Welcome back</h2>
              <p className="text-sm text-slate-400">Use your account credentials to continue to your dashboard.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input label="Email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="hello@startup.com" />
              <Input label="Password" name="password" type="password" value={formData.password} onChange={handleChange} placeholder="●●●●●●●●" />
              {error && <p className="text-sm text-rose-400">{error}</p>}
              <Button type="submit" disabled={isLoading} className="w-full py-4">
                {isLoading ? "Signing in..." : "Login"}
              </Button>
            </form>
            <div className="mt-6 border-t border-white/10 pt-6 text-center text-sm text-slate-500">
              Don’t have an account? <Link to="/register" className="text-cyan-300 hover:text-white">Create one</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;