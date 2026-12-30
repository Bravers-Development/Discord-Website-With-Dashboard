import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink, MessageCircle, Clock, ArrowRight } from 'lucide-react';

const Support = () => {
  const [countdown, setCountdown] = useState(5);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setRedirecting(true);
          window.location.href = 'https://discord.com/invite/GcPyHcG6xE';
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleRedirectNow = () => {
    setRedirecting(true);
    window.location.href = 'https://discord.com/invite/GcPyHcG6xE';
  };

  return (
    <div className="min-h-screen flex flex-col circuit-bg relative overflow-hidden">
      <Helmet>
        <title>Support | Bravers Discord Bot - Get Help & Join Community</title>
        <meta name="description" content="Get support for Bravers Discord Bot. Join our Discord server for help with setup, commands, security settings, and community assistance." />
        <link rel="canonical" href="https://braversbot.vercel.app/support" />
        <meta property="og:title" content="Support | Bravers Discord Bot" />
        <meta property="og:description" content="Get help with Bravers Bot setup, commands, and security configuration." />
        <meta property="og:url" content="https://braversbot.vercel.app/support" />
      </Helmet>
      <div className="absolute inset-0 bg-gradient-to-br from-branding-purple/10 via-transparent to-branding-red/10"></div>
      
      {/* Header */}
      <header className="relative z-10 p-4 border-b border-branding-purple/20">
        <div className="container mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-branding-purple to-branding-red p-[2px]">
              <div className="w-full h-full rounded-lg bg-branding-darker flex items-center justify-center">
                <MessageCircle className="h-4 w-4 text-white" />
              </div>
            </div>
            <span className="text-lg font-bold text-gradient-purple">Bravers Support</span>
          </Link>
          
          <Button variant="outline" asChild className="border-branding-purple/30 text-white hover:bg-branding-purple/10 text-sm py-1.5 px-3 h-auto">
            <Link to="/">← Back</Link>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 md:py-12">
        <div className="container mx-auto max-w-2xl">
          <Card className="glass-card border-branding-purple/20 overflow-hidden">
            <div className="relative">
              {/* Animated background */}
              <div className="absolute inset-0">
                <div className="absolute inset-0 bg-gradient-to-br from-branding-purple/20 to-branding-red/20"></div>
                <div className="absolute top-0 left-0 w-full h-full">
                  <div className="absolute top-4 right-4 w-16 h-16 rounded-full bg-branding-purple/20 blur-xl animate-pulse"></div>
                  <div className="absolute bottom-4 left-4 w-16 h-16 rounded-full bg-branding-red/20 blur-xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                </div>
                <div className="absolute inset-0 backdrop-blur-sm"></div>
              </div>

              <CardContent className="relative z-10 text-center py-16 px-8">
                {/* Icon */}
                <div className="w-20 h-20 rounded-full bg-gradient-to-r from-branding-purple to-branding-red p-[2px] mx-auto mb-6">
                  <div className="w-full h-full rounded-full bg-branding-darker flex items-center justify-center">
                    <MessageCircle className="h-10 w-10 text-white" />
                  </div>
                </div>

                {/* Title */}
                <h1 className="text-4xl md:text-5xl font-bold mb-4">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-branding-purple via-white to-branding-red">
                    Redirecting to Discord
                  </span>
                </h1>

                {/* Description */}
                <p className="text-gray-300 text-lg mb-8 max-w-lg mx-auto">
                  You're being redirected to our Discord support server where you can get help from our community and development team.
                </p>

                {/* Countdown */}
                <div className="flex items-center justify-center space-x-4 mb-8">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-branding-red to-branding-purple p-[2px]">
                    <div className="w-full h-full rounded-full bg-branding-darker flex items-center justify-center">
                      <span className="text-2xl font-bold text-white">{countdown}</span>
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="text-white font-semibold">Redirecting in</div>
                    <div className="text-gray-400 text-sm">seconds</div>
                  </div>
                </div>

                {/* Manual redirect button */}
                <div className="space-y-4">
                  <Button 
                    onClick={handleRedirectNow}
                    disabled={redirecting}
                    className="bg-gradient-to-r from-branding-purple to-branding-red text-white hover:opacity-90 disabled:opacity-50 px-8 py-3 text-lg font-semibold"
                  >
                    {redirecting ? (
                      <>
                        <Clock className="mr-2 h-5 w-5 animate-spin" />
                        Redirecting...
                      </>
                    ) : (
                      <>
                        <ExternalLink className="mr-2 h-5 w-5" />
                        Join Discord Now
                      </>
                    )}
                  </Button>
                  
                  <p className="text-sm text-gray-400">
                    Or visit manually: 
                    <a 
                      href="https://discord.com/invite/GcPyHcG6xE" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-branding-purple hover:text-branding-red transition-colors ml-1 underline"
                    >
                      discord.gg/GcPyHcG6xE
                    </a>
                  </p>
                </div>

                {/* Support info */}
                <div className="mt-12 pt-8 border-t border-branding-purple/20">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="text-left">
                      <h3 className="text-white font-semibold mb-2">Need Help With:</h3>
                      <ul className="text-gray-400 space-y-1">
                        <li>• Bot setup and configuration</li>
                        <li>• Command usage and features</li>
                        <li>• Security and anti-nuke settings</li>
                      </ul>
                    </div>
                    <div className="text-left">
                      <h3 className="text-white font-semibold mb-2">Contact:</h3>
                      <ul className="text-gray-400 space-y-1">
                        <li>• Mention @Unknown for support</li>
                        <li>• Join #general for community help</li>
                        <li>• Check #announcements for updates</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Support;