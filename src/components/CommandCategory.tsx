
import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronUp, Info, ExternalLink } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Link } from 'react-router-dom';

interface Command {
  name: string;
  description?: string;
}

interface CommandCategoryProps {
  title: string;
  commands: Command[];
  className?: string;
  description?: string;
  features?: string[];
}

const CommandCategory = ({ title, commands, className, description, features }: CommandCategoryProps) => {
  const [expanded, setExpanded] = useState(false);

  const getCommandSlug = (commandName: string) => {
    // Remove ? prefix and convert to lowercase for URL
    return commandName.replace('?', '').toLowerCase();
  };

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold mb-2 text-white flex items-center gap-2">
          {title}
          {description && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="cursor-help">
                    <Info size={16} className="text-gray-400" />
                  </span>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>{description}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </h3>
        {commands.length > 5 && (
          <button 
            onClick={() => setExpanded(!expanded)}
            className="text-gray-400 hover:text-white"
            aria-label={expanded ? "Show less commands" : "Show more commands"}
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        )}
      </div>

      {features && features.length > 0 && (
        <div className="ml-2 text-gray-300 text-sm mb-2">
          <ul className="list-disc ml-4 space-y-1">
            {features.map((feature, index) => (
              <li key={index}>{feature}</li>
            ))}
          </ul>
        </div>
      )}
      
      <ul className="space-y-2">
        {commands.slice(0, expanded ? commands.length : 5).map((cmd) => (
          <li key={cmd.name} className="group">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <code className="bg-branding-dark px-2 py-1 rounded">{cmd.name}</code>
                {cmd.description && (
                  <span className="ml-2 text-gray-400">- {cmd.description}</span>
                )}
              </div>
              <Link 
                to={`/docs/command/${getCommandSlug(cmd.name)}`}
                className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 text-branding-red hover:text-branding-red/80"
                title="View detailed information"
              >
                <ExternalLink size={14} />
              </Link>
            </div>
          </li>
        ))}
        {!expanded && commands.length > 5 && (
          <li className="text-center text-sm text-gray-400">
            {commands.length - 5} more commands hidden
          </li>
        )}
      </ul>
    </div>
  );
};

export default CommandCategory;
