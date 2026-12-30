
import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface TypewriterTextProps {
  text: string;
  className?: string;
  delay?: number;
  speed?: number;
}

const TypewriterText = ({ 
  text, 
  className, 
  delay = 1000, 
  speed = 100 
}: TypewriterTextProps) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    // Initial delay before typing starts
    const initialTimeout = setTimeout(() => {
      setIsTyping(true);
    }, delay);

    return () => clearTimeout(initialTimeout);
  }, [delay]);

  useEffect(() => {
    if (!isTyping) return;

    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + text[currentIndex]);
        setCurrentIndex(currentIndex + 1);
      }, speed);

      return () => clearTimeout(timeout);
    } else {
      // Wait and reset to type again
      const resetTimeout = setTimeout(() => {
        setDisplayedText('');
        setCurrentIndex(0);
      }, 3000); // Wait 3 seconds before restarting

      return () => clearTimeout(resetTimeout);
    }
  }, [isTyping, currentIndex, text, speed]);

  return (
    <span className={cn(className)}>
      {displayedText}
      <span className="inline-block w-0.5 h-6 bg-branding-red animate-pulse ml-1 align-middle"></span>
    </span>
  );
};

export default TypewriterText;
