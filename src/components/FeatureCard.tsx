
import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface FeatureCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  className?: string;
}

const FeatureCard = ({ title, description, icon, className }: FeatureCardProps) => {
  return (
    <div
      className={cn(
        "group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.04] via-branding-darker/80 to-branding-dark/90 p-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)] transition-all duration-300 hover:-translate-y-1 hover:border-branding-purple/40 hover:shadow-[0_25px_60px_-20px_rgba(153,51,255,0.45)]",
        className
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(153,51,255,0.18),transparent_40%),radial-gradient(circle_at_bottom_right,rgba(255,0,51,0.14),transparent_35%)] opacity-80" />
      <div className="relative z-10 flex h-full flex-col">
        <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-branding-purple/25 bg-white/[0.04] text-branding-red shadow-inner shadow-branding-red/10">
          {icon}
        </div>
        <h3 className="mb-2 text-base font-semibold text-white md:text-lg">{title}</h3>
        <p className="text-sm leading-relaxed text-gray-300">{description}</p>
      </div>
    </div>
  );
};

export default FeatureCard;
