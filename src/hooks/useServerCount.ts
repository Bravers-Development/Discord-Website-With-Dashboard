import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ServerCountData {
  server_count: number;
  bot_name: string;
  updated_at: string;
}

// Module-level shared cache so multiple components don't each spawn
// their own polling interval and duplicate edge function requests.
const REFRESH_MS = 120_000; // 2 minutes , server stats don't change quickly
let cached: ServerCountData | null = null;
let lastFetch = 0;
let inflight: Promise<ServerCountData | null> | null = null;
const subscribers = new Set<(d: ServerCountData | null, loading: boolean, error: string | null) => void>();
let intervalStarted = false;

const fetchOnce = async (): Promise<ServerCountData | null> => {
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const { data: response, error } = await supabase.functions.invoke('servercount');
      if (error) {
        subscribers.forEach((cb) => cb(cached, false, 'Failed to fetch server count'));
        return cached;
      }
      if (response) {
        cached = response as ServerCountData;
        lastFetch = Date.now();
        subscribers.forEach((cb) => cb(cached, false, null));
      }
      return cached;
    } catch {
      subscribers.forEach((cb) => cb(cached, false, 'Failed to fetch server count'));
      return cached;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
};

export const useServerCount = () => {
  const [data, setData] = useState<ServerCountData>(
    cached ?? {
      server_count: 0,
      bot_name: 'Bravers Bot',
      updated_at: new Date().toISOString(),
    }
  );
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cb = (d: ServerCountData | null, l: boolean, e: string | null) => {
      if (d) setData(d);
      setLoading(l);
      setError(e);
    };
    subscribers.add(cb);

    // Use cached value if recent
    if (cached && Date.now() - lastFetch < REFRESH_MS) {
      setData(cached);
      setLoading(false);
    } else {
      fetchOnce();
    }

    if (!intervalStarted) {
      intervalStarted = true;
      setInterval(() => {
        fetchOnce();
      }, REFRESH_MS);
    }

    return () => {
      subscribers.delete(cb);
    };
  }, []);

  return { data, loading, error, refetch: fetchOnce };
};
