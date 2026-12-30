
import React from 'react';
import { useServerCount } from '@/hooks/useServerCount';
import { Server, Activity } from 'lucide-react';

interface LiveServerCountProps {
  className?: string;
}

const LiveServerCount = ({ className = '' }: LiveServerCountProps) => {
  const { data, loading, error } = useServerCount();

  if (loading) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <Server className="h-4 w-4 text-branding-purple animate-pulse" />
        <span className="text-gray-400">Loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <Server className="h-4 w-4 text-red-400" />
        <span className="text-red-400">Failed to load</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div className="flex items-center space-x-1">
        <Server className="h-4 w-4 text-branding-purple" />
        <Activity className="h-3 w-3 text-green-500 animate-pulse" />
      </div>
      <span className="text-white font-semibold">
        {data.server_count.toLocaleString()} servers
      </span>
    </div>
  );
};

export default LiveServerCount;
