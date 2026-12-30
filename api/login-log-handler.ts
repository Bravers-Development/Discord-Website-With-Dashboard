import type { ApiRequest, ApiResponse, ServerEnvironment } from './runtime';

const DISCORD_API = 'https://discord.com/api/v10';

interface DiscordUser {
  id: string;
  username: string;
  global_name?: string | null;
  avatar?: string | null;
  discriminator?: string;
}

function isDiscordUser(value: unknown): value is DiscordUser {
  if (typeof value !== 'object' || value === null) return false;
  const user = value as Record<string, unknown>;
  return typeof user.id === 'string' &&
    /^\d{17,20}$/.test(user.id) &&
    typeof user.username === 'string' &&
    (user.global_name === undefined || user.global_name === null || typeof user.global_name === 'string') &&
    (user.avatar === undefined || user.avatar === null || typeof user.avatar === 'string') &&
    (user.discriminator === undefined || typeof user.discriminator === 'string');
}

function discordAvatarUrl(user: DiscordUser): string {
  if (user.avatar) {
    const extension = user.avatar.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${extension}?size=256`;
  }

  const discriminator = user.discriminator ?? '0';
  const index = discriminator === '0'
    ? Number((BigInt(user.id) >> 22n) % 6n)
    : Number.parseInt(discriminator, 10) % 5;
  return `https://cdn.discordapp.com/embed/avatars/${Number.isFinite(index) ? index : 0}.png`;
}

function safeEmbedText(value: string, maxLength: number): string {
  return value.replaceAll('@', '@\u200b').replace(/[\r\n]/g, ' ').slice(0, maxLength);
}

function isValidWebhookUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
      ['discord.com', 'discordapp.com'].includes(url.hostname) &&
      url.pathname.startsWith('/api/webhooks/');
  } catch {
    return false;
  }
}

export async function handleLoginLog(req: ApiRequest, res: ApiResponse, env: ServerEnvironment) {
  const loginLogWebhook = env.LOGIN_LOG ?? '';
  const allowedOrigins = new Set(
    (env.ALLOWED_ORIGINS ?? 'http://localhost:8080,http://127.0.0.1:8080')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  );

  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const origin = req.headers.origin;
  if (typeof origin !== 'string' || !allowedOrigins.has(origin)) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }

  if (!loginLogWebhook) {
    console.error('LOGIN_LOG is not configured');
    return res.status(503).json({ error: 'Login logging is not configured' });
  }
  if (!isValidWebhookUrl(loginLogWebhook)) {
    console.error('LOGIN_LOG must be a valid Discord webhook URL');
    return res.status(500).json({ error: 'Login logging is misconfigured' });
  }

  const body = req.body as { accessToken?: unknown } | undefined;
  if (typeof body?.accessToken !== 'string' || body.accessToken.length === 0 || body.accessToken.length > 4096) {
    return res.status(400).json({ error: 'A valid Discord access token is required' });
  }

  let discordResponse: Response;
  try {
    discordResponse = await fetch(`${DISCORD_API}/users/@me`, {
      headers: { Authorization: `Bearer ${body.accessToken}` },
      signal: AbortSignal.timeout(6000),
    });
  } catch (error) {
    console.error('Could not verify Discord identity for login log', error);
    return res.status(502).json({ error: 'Could not verify Discord identity' });
  }

  if (!discordResponse.ok) {
    if (discordResponse.status >= 500) {
      console.error('Discord identity verification failed with status', discordResponse.status);
      return res.status(502).json({ error: 'Could not verify Discord identity' });
    }
    return res.status(401).json({ error: 'Invalid or expired Discord session' });
  }

  let user: unknown;
  try {
    user = await discordResponse.json();
  } catch (error) {
    console.error('Discord returned an invalid identity response for login log', error);
    return res.status(502).json({ error: 'Could not verify Discord identity' });
  }
  if (!isDiscordUser(user)) {
    console.error('Discord identity response is missing expected user fields');
    return res.status(502).json({ error: 'Could not verify Discord identity' });
  }

  const username = safeEmbedText(user.global_name || user.username, 256);
  const loginTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    dateStyle: 'medium',
    timeStyle: 'long',
  }).format(new Date());

  try {
    const webhookResponse = await fetch(loginLogWebhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: `<@${user.id}>`,
        allowed_mentions: { users: [user.id] },
        embeds: [{
          color: 0x5865f2,
          author: {
            name: username,
            icon_url: discordAvatarUrl(user),
          },
          thumbnail: { url: discordAvatarUrl(user) },
          fields: [
            { name: 'User', value: `<@${user.id}>`, inline: true },
            { name: 'User ID', value: user.id, inline: true },
            { name: 'Login time (GMT+6)', value: loginTime, inline: false },
          ],
          footer: { text: 'Bravers dashboard login' },
        }],
      }),
      signal: AbortSignal.timeout(6000),
    });

    if (!webhookResponse.ok) {
      console.error('Login log webhook returned status', webhookResponse.status);
      return res.status(502).json({ error: 'Could not send login log' });
    }
  } catch (error) {
    console.error('Could not send login log to webhook', error);
    return res.status(502).json({ error: 'Could not send login log' });
  }

  return res.status(204).end();
}

