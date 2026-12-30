import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DISCORD_CLIENT_ID } from "@/dashboard/config";
import { clearDashboardApiCache, dashApi } from "@/dashboard/api";

interface Guild {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
  premium?: boolean;
  botPresent?: boolean;
}

interface User {
  id: string;
  username: string;
  globalName: string;
  avatar: string;
  banner: string | null;
  bannerColor: string | null;
  discriminator: string;
  guilds: Guild[];
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  sessionExpired: boolean;
  /** True if the logged-in user personally has premium (user-level) */
  isUserPremium: boolean;
  /** True while the premium check API call is in-flight */
  premiumLoading: boolean;
  login: () => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  sessionExpired: false,
  isUserPremium: false,
  premiumLoading: false,
  login: () => {},
  logout: () => {},
  isAuthenticated: false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [isUserPremium, setIsUserPremium] = useState(false);
  const [premiumLoading, setPremiumLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = () => {
      try {
        const storedUser = localStorage.getItem("discord_user");
        const sessionToken = sessionStorage.getItem("discord_access_token");
        const cachedPremium = localStorage.getItem("bravers_user_premium") === "true";

        if (storedUser && sessionToken) {
          const parsed = JSON.parse(storedUser);
          setUser(parsed);
          setSessionExpired(false);
          // Use cached value immediately so UI isn't blank
          setIsUserPremium(cachedPremium);

          // Refresh user premium status from bot API (non-blocking)
          setPremiumLoading(true);
          dashApi.isUserPremium()
            .then((r) => {
              setIsUserPremium(r.premium);
              localStorage.setItem("bravers_user_premium", String(r.premium));
            })
            .catch(() => {
              // Use cached value on failure - don't block the UI
              setIsUserPremium(cachedPremium);
            })
            .finally(() => {
              setPremiumLoading(false);
            });
        } else if (storedUser && !sessionToken) {
          setUser(JSON.parse(storedUser));
          setSessionExpired(true);
          setIsUserPremium(cachedPremium);
        } else {
          localStorage.removeItem("discord_user");
          localStorage.removeItem("bravers_user_premium");
          setUser(null);
          setSessionExpired(false);
          setIsUserPremium(false);
        }
      } catch (error) {
        console.error("Failed to parse stored user", error);
        localStorage.removeItem("discord_user");
        localStorage.removeItem("bravers_user_premium");
        setUser(null);
        setSessionExpired(false);
        setIsUserPremium(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
    window.addEventListener("storage", checkAuth);
    return () => window.removeEventListener("storage", checkAuth);
  }, []);

  const login = () => {
    const REDIRECT_URI = `${window.location.origin}/auth/callback`;
    const state = crypto.randomUUID();
    sessionStorage.setItem("discord_oauth_state", state);
    const params = new URLSearchParams({
      client_id: DISCORD_CLIENT_ID,
      redirect_uri: REDIRECT_URI,
      response_type: "code",
      scope: "identify guilds",
      state,
    });
    const DISCORD_AUTH_URL = `https://discord.com/api/oauth2/authorize?${params}`;
    window.location.href = DISCORD_AUTH_URL;
  };

  const logout = () => {
    clearDashboardApiCache();
    setUser(null);
    setSessionExpired(false);
    setIsUserPremium(false);
    setPremiumLoading(false);
    localStorage.removeItem("discord_user");
    localStorage.removeItem("bravers_user_premium");
    sessionStorage.removeItem("discord_access_token");
    navigate("/");
  };

  const value = {
    user,
    loading,
    sessionExpired,
    isUserPremium,
    premiumLoading,
    login,
    logout,
    isAuthenticated: !!user && !sessionExpired,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
