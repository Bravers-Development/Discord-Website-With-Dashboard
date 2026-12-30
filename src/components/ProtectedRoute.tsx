import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: ReactNode;
}

/**
 * Guards dashboard routes.
 *
 * Three states:
 *  1. loading - show spinner
 *  2. user === null - no profile at all → redirect to /login
 *  3. user exists but sessionExpired - show children with session-expired banner
 *     (banner is rendered inside ServerLayout / AuthContext, not here)
 *  4. fully authenticated - show children normally
 */
const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, loading, sessionExpired } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-branding-darker">
        <div className="text-center">
          <Loader2 className="animate-spin h-8 w-8 mx-auto text-branding-purple mb-3" />
          <p className="text-sm text-gray-400">Loading session...</p>
        </div>
      </div>
    );
  }

  // No user profile at all - fully logged out
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // User profile exists (even if session token expired) - render children.
  // The session-expired banner is shown inside ServerLayout.
  return <>{children}</>;
};

export default ProtectedRoute;
