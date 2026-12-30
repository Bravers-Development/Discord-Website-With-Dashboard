import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// ── CORS - restricted to explicitly configured site origins ───────────────
// Allowing '*' would let any website trigger the OAuth exchange.
const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:8080",
  "http://127.0.0.1:8080",
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3001",
];

function getAllowedOrigins(): Set<string> {
  const configured = Deno.env.get("ALLOWED_ORIGINS") ?? "";
  return new Set(
    [...DEFAULT_ALLOWED_ORIGINS, ...configured.split(",")]
      .map((origin) => origin.trim())
      .filter(Boolean),
  );
}

function corsHeadersFor(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin");
  const allowedOrigins = getAllowedOrigins();

  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

const DISCORD_API = "https://discord.com/api/v10";
const CLIENT_ID   = "1196511938323173479";

serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (origin && !getAllowedOrigins().has(origin)) {
    return new Response(
      JSON.stringify({ error: "Origin not allowed" }),
      { status: 403, headers: { "Content-Type": "application/json" } },
    );
  }

  const corsHeaders = corsHeadersFor(req);

  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  try {
    const { code, redirect_uri } = await req.json();

    if (!code) {
      return new Response(
        JSON.stringify({ error: "No authorization code provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // CLIENT_SECRET is a Supabase secret - lives server-side only, never in the browser
    const CLIENT_SECRET = Deno.env.get("DISCORD_CLIENT_SECRET");
    if (!CLIENT_SECRET) {
      return new Response(
        JSON.stringify({ error: "Server configuration error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Exchange the OAuth code for tokens (server-side)
    const tokenResponse = await fetch(`${DISCORD_API}/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error("Token exchange failed:", errorText);
      return new Response(
        JSON.stringify({ error: "Authentication failed" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const tokens = await tokenResponse.json();

    // Fetch user profile
    const userResponse = await fetch(`${DISCORD_API}/users/@me`, {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!userResponse.ok) {
      return new Response(
        JSON.stringify({ error: "Failed to fetch user data" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const user = await userResponse.json();

    // Fetch user's guild list
    const guildsResponse = await fetch(`${DISCORD_API}/users/@me/guilds`, {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    let guilds: any[] = [];
    if (guildsResponse.ok) {
      guilds = await guildsResponse.json();
    }

    // Build avatar URL
    let avatarUrl: string | null = null;
    if (user.avatar) {
      const ext = user.avatar.startsWith("a_") ? "gif" : "png";
      avatarUrl = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=256`;
    } else {
      const defaultIndex =
        user.discriminator === "0"
          ? (BigInt(user.id) >> 22n) % 6n
          : parseInt(user.discriminator) % 5;
      avatarUrl = `https://cdn.discordapp.com/embed/avatars/${defaultIndex}.png`;
    }

    // Build banner URL
    let bannerUrl: string | null = null;
    if (user.banner) {
      const ext = user.banner.startsWith("a_") ? "gif" : "png";
      bannerUrl = `https://cdn.discordapp.com/banners/${user.id}/${user.banner}.${ext}?size=600`;
    }

    // Enrich guilds with icon URLs
    const processedGuilds = guilds.map((guild: any) => ({
      id: guild.id,
      name: guild.name,
      icon: guild.icon
        ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.${
            guild.icon.startsWith("a_") ? "gif" : "png"
          }?size=128`
        : null,
      owner: guild.owner,
      permissions: guild.permissions,
    }));

    // ── Security: what we return to the browser ───────────────────────────
    // accessToken  → returned (stored in sessionStorage by AuthCallback.tsx,
    //                used by the dashboard API gateway to verify identity server-side)
    // refreshToken → intentionally OMITTED - never sent to the browser.
    //                Discarding it here means the token can't be abused even
    //                if localStorage/sessionStorage is compromised.
    const userData = {
      id: user.id,
      username: user.username,
      globalName: user.global_name || user.username,
      discriminator: user.discriminator,
      avatar: avatarUrl,
      banner: bannerUrl,
      bannerColor: user.banner_color,
      accentColor: user.accent_color,
      accessToken: tokens.access_token,  // sessionStorage only - see AuthCallback.tsx
      // refreshToken: OMITTED - not returned to the browser
      guilds: processedGuilds,
    };

    return new Response(JSON.stringify(userData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Discord auth error:", error);
    return new Response(
      JSON.stringify({ error: "Authentication failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
