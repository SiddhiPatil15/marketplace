import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

function ProtectedRoute({ children }) {
  const { isAuthenticated, isRestoring } = useSelector((state) => state.auth);

  // While restoring session from token, show a loader — don't redirect yet
  if (isRestoring) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin" />
          <p className="text-sm text-slate-400 tracking-widest uppercase">Restoring session…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return children;
}

export default ProtectedRoute;
