import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const AuthCallback = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const processAuth = async () => {
      try {
        const queryParams = new URLSearchParams(window.location.search);
        const code = queryParams.get("code");
        const returnedState = queryParams.get("state");
        const expectedState = sessionStorage.getItem("discord_oauth_state");
        sessionStorage.removeItem("discord_oauth_state");

        if (!returnedState || !expectedState || returnedState !== expectedState) {
          throw new Error("Discord login state validation failed. Please try logging in again.");
        }

        if (!code) {
          throw new Error("No authorization code received from Discord");
        }

        const redirectUri = `${window.location.origin}/auth/callback`;

        const { data, error: fnError } = await supabase.functions.invoke("discord-auth", {
          body: { code, redirect_uri: redirectUri },
        });

        if (fnError) throw new Error(fnError.message || "Failed to authenticate");
        if (data?.error) throw new Error(data.error);

        // ── Secure token handling ──────────────────────────────────────────
        // accessToken: stored in sessionStorage only (cleared when browser closes)
        // refreshToken: intentionally discarded - never stored in the browser
        // User profile (name, avatar, guilds): stored in localStorage (safe, non-sensitive)
        const { accessToken, refreshToken: _discarded, ...safeUserData } = data;
        void _discarded; // explicitly unused - do not store in browser

        if (accessToken) {
          sessionStorage.setItem("discord_access_token", accessToken);
        }
        localStorage.setItem("discord_user", JSON.stringify(safeUserData));

        if (accessToken) {
          void (async () => {
            try {
              const logResponse = await fetch("/api/login-log", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken }),
                keepalive: true,
              });
              if (!logResponse.ok) {
                const result = await logResponse.json().catch(() => null);
                console.error("Login log request failed:", result?.error || logResponse.statusText);
              }
            } catch (logError) {
              console.error("Could not send login log:", logError);
            }
          })();
        } else {
          console.error("Login log was not sent because Discord did not return an access token");
        }

        toast({
          title: "Login Successful",
          description: `Welcome, ${data.globalName || data.username}!`,
        });

        setTimeout(() => {
          window.location.href = "/dashboard/loading";
        }, 500);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to authenticate with Discord";
        console.error("Authentication error:", err);
        setError(message);
        toast({
          title: "Authentication Failed",
          description: message || "Could not log in with Discord",
          variant: "destructive",
        });
      }
    };

    processAuth();
  }, [navigate, toast]);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-branding-dark">
        <div className="glass-card p-6 max-w-md text-center">
          <h1 className="text-xl font-bold text-red-500 mb-4">Authentication Error</h1>
          <p className="text-white mb-4">{error}</p>
          <button
            onClick={() => navigate("/")}
            className="bg-gradient-to-r from-branding-red to-branding-purple hover:opacity-90 text-white px-4 py-2 rounded"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-branding-dark">
      <div className="glass-card p-6 max-w-md text-center">
        <h1 className="text-xl font-bold text-gradient-purple mb-4">Logging you in...</h1>
        <Loader2 className="animate-spin h-8 w-8 mx-auto text-branding-purple" />
        <p className="text-sm text-gray-400 mt-4">Fetching your Discord data...</p>
      </div>
    </div>
  );
};

export default AuthCallback;
