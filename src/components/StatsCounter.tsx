
import React, { useEffect, useState, useRef } from 'react';
import { cn } from '@/lib/utils';

interface StatsCounterProps {
  end?: number;
  suffix?: string;
  label: string;
  className?: string;
  color: 'red' | 'purple';
  duration?: number;
  liveData?: number | null;
}

const StatsCounter = ({ end, suffix = '', label, className, color, duration = 2000, liveData }: StatsCounterProps) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  // Use live data if available, otherwise use the end prop
  const targetValue = liveData !== undefined && liveData !== null ? liveData : (end || 0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCount(targetValue * easeOutQuart);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [isVisible, targetValue, duration]);

  const colorClasses = {
    red: 'text-branding-red',
    purple: 'text-branding-purple'
  };

  return (
    <div ref={elementRef} className={cn("text-center overflow-hidden w-full h-full flex flex-col justify-center min-h-[70px] sm:min-h-[80px]", className)}>
      <h3 className={cn('text-sm sm:text-base md:text-lg font-bold mb-1 break-words leading-tight', colorClasses[color])}>
        {Math.floor(count).toLocaleString()}{suffix}
      </h3>
      <p className="text-[10px] sm:text-xs text-gray-400 font-medium break-words leading-tight">{label}</p>
    </div>
  );
};

export default StatsCounter;
