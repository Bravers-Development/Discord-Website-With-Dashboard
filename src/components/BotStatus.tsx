import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Server, Activity } from 'lucide-react';
import { useServerCount } from '@/hooks/useServerCount';

/**
 * Public-facing bot status. Reads server count from the public `server_stats`
 * table via the existing useServerCount hook. Never reads any bearer token ,
 * the previous VITE_Token reference was removed because Vite inlines all
 * VITE_* env vars into the public bundle.
 */
const BotStatus = () => {
  const { data, loading } = useServerCount();
  const count = data?.server_count ?? null;
  const [lastSynced, setLastSynced] = useState<Date | null>(null);

  useEffect(() => {
    if (!loading) setLastSynced(new Date());
  }, [loading, count]);

  const online = !loading && count !== null && count > 0;

  return (
    <Card className="glass-card border-branding-purple/20">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <CardTitle className="text-lg font-medium text-white">Bot Status</CardTitle>
            {online && <Activity className="h-4 w-4 text-green-500 animate-pulse" />}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {loading ? (
              <Loader2 className="animate-spin h-4 w-4 text-branding-purple" />
            ) : (
              <Badge className={`${online ? 'bg-green-500' : 'bg-red-500'} text-white`}>
                {online ? 'Online' : 'Offline'}
              </Badge>
            )}
            {count !== null && (
              <div className="flex items-center space-x-1 ml-2">
                <Server className="h-3 w-3 text-gray-400" />
                <span className="text-sm text-gray-400">{count} servers</span>
              </div>
            )}
          </div>
          {lastSynced && (
            <span className="text-xs text-gray-400">
              Last updated: {lastSynced.toLocaleTimeString()}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default BotStatus;
