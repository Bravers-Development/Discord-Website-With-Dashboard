
import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FeatureCard from '@/components/FeatureCard';
import TypewriterText from '@/components/TypewriterText';
import ParticleBackground from '@/components/ParticleBackground';
import StatsCounter from '@/components/StatsCounter';
import TechSpecs from '@/components/TechSpecs';
import TestimonialCarousel from '@/components/TestimonialCarousel';
import LiveServerCount from '@/components/LiveServerCount';
import BotPreview3D from '@/components/BotPreview3D';
import { useServerCount } from '@/hooks/useServerCount';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { DASHBOARD_RELEASE, isDashboardReleaseActive } from '@/lib/releaseNews';
import { Shield, MessageSquare, Gift, Bell, Lock, AlertTriangle, Code, Zap, Database, UserCheck, ShieldCheck, ShieldAlert, Star, Users, Server, Activity, LayoutDashboard } from 'lucide-react';

const Index = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isReleaseNoticeActive, setIsReleaseNoticeActive] = useState(isDashboardReleaseActive);
  const { data: serverData } = useServerCount();

  // Scroll animations for each section
  const statsAnim = useScrollAnimation({ threshold: 0.2 });
  const featuresAnim = useScrollAnimation({ threshold: 0.15 });
  const securityAnim = useScrollAnimation({ threshold: 0.15 });
  const ctaAnim = useScrollAnimation({ threshold: 0.2 });

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    if (!isReleaseNoticeActive) return;

    const expiresInMs = new Date(DASHBOARD_RELEASE.expiresAt).getTime() - Date.now();
    const timeout = window.setTimeout(() => setIsReleaseNoticeActive(false), Math.max(0, expiresInMs));
    return () => window.clearTimeout(timeout);
  }, [isReleaseNoticeActive]);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-branding-darker">
      <Helmet>
        <title>Bravers Discord Bot - Best Discord Bot 2026 | Advanced Security & Music Bot</title>
        <meta name="description" content="Bravers Bot - The best Discord bot 2026 with advanced security, music player, giveaways & moderation. Fastest stable Discord bot for your server." />
        <link rel="canonical" href="https://braversbot.vercel.app/" />
        <meta property="og:title" content="Bravers Discord Bot - Best Discord Bot 2026" />
        <meta property="og:description" content="Enterprise-grade Discord server protection with advanced AI security, music, giveaways & moderation." />
        <meta property="og:url" content="https://braversbot.vercel.app/" />
        <meta property="og:type" content="website" />
      </Helmet>
      {/* Futuristic Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 futuristic-grid opacity-50" />
        <ParticleBackground />
        {/* Animated glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-branding-purple/20 rounded-full blur-3xl animate-glow-breathe" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-branding-red/15 rounded-full blur-3xl animate-glow-breathe delay-500" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-branding-purple/5 rounded-full animate-hex-rotate" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-branding-red/5 rounded-full animate-hex-rotate" style={{ animationDirection: 'reverse', animationDuration: '30s' }} />
        {/* Scanning line */}
        <div className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-branding-purple/40 to-transparent animate-scanning-line" />
      </div>

      <Navbar />

      {isReleaseNoticeActive && (
        <section className="relative z-20 px-4 pt-20 sm:pt-24">
          <div className="container mx-auto max-w-6xl">
            <Link
              to={`/news/${DASHBOARD_RELEASE.slug}`}
              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-branding-red/30 bg-branding-dark/80 px-4 py-3 backdrop-blur-xl transition-colors hover:border-branding-red/60"
              aria-label="Read about the new Bravers web dashboard"
            >
              <div className="flex items-start gap-3">
                <Bell className="mt-0.5 h-4 w-4 shrink-0 text-branding-red" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-branding-red">New Bravers update</p>
                  <p className="text-sm text-white">{DASHBOARD_RELEASE.title}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-300 group-hover:text-white">
                View more <Activity className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </section>
      )}
      
      {/* Hero Section */}
      <section className="pt-20 pb-8 md:pt-24 md:pb-12 px-4 relative z-10">
        <div className="container mx-auto relative grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-10 items-center">
          <div className={`text-center lg:text-left transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            {/* Logo container */}
            <div className="inline-block mb-4 relative">
              <div className="absolute inset-0 bg-gradient-to-br from-branding-red/20 to-branding-purple/20 rounded-full blur-xl animate-pulse scale-125"></div>
              <div className="relative p-2.5 rounded-xl bg-branding-dark/50 backdrop-blur-xl border border-branding-purple/20">
                <img 
                  src="/bravers-logo-circle.png"
                  alt="Bravers red logo"
                  className="relative h-10 w-10 md:h-12 md:w-12 object-contain"
                />
              </div>
            </div>

            <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-3 relative">
              <span className="text-gradient-purple animate-fade-in inline-block">
                Lightning-Fast
              </span>
              <br />
              <span className="text-white relative">
                Server Protection
              </span>
            </h1>

            <p className="text-sm md:text-base text-gray-400 mb-5 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Enterprise-grade Discord server protection powered by advanced AI algorithms. 
              Defend against sophisticated attacks with military-precision security protocols.
            </p>
            
            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center lg:justify-start items-center gap-2 mb-5 text-xs">
              <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-branding-dark/60 backdrop-blur-sm border border-branding-purple/20">
                <Shield className="h-3 w-3 text-green-500" />
                <span className="text-gray-400">SOC 2 Compliant</span>
              </div>
              <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-branding-dark/60 backdrop-blur-sm border border-branding-purple/20">
                <Star className="h-3 w-3 text-yellow-500" />
                <span className="text-gray-400">4.9/5 Rating</span>
              </div>
              <LiveServerCount />
            </div>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3">
              <a 
                href="https://discord.com/oauth2/authorize?client_id=1196511938323173479&permissions=8&response_type=code&redirect_uri=https%3A%2F%2Fdiscord.gg%2FGcPyHcG6xE&scope=guilds+bot+applications.commands"
                target="_blank"
                rel="noopener noreferrer"
                className="relative group"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-branding-red via-branding-purple to-branding-red rounded-lg blur-sm opacity-50 group-hover:opacity-80 transition duration-500 animate-gradient-x"></div>
                <Button className="relative w-full sm:w-auto text-xs md:text-sm px-5 py-2.5 bg-branding-darker/90 hover:bg-branding-dark border border-branding-red/40 text-white font-medium backdrop-blur-sm">
                  <Shield className="mr-1.5 h-3.5 w-3.5" /> Deploy Protection
                </Button>
              </a>
              <Link to="/dashboard" className="relative group">
                <Button variant="outline" className="relative w-full sm:w-auto text-xs md:text-sm px-5 py-2.5 border-branding-red/40 text-white hover:bg-branding-red/10 font-medium backdrop-blur-sm">
                  <LayoutDashboard className="mr-1.5 h-3.5 w-3.5" /> Open Dashboard
                </Button>
              </Link>
              <Link to="/docs" className="relative group">
                <Button variant="outline" className="relative w-full sm:w-auto text-xs md:text-sm px-5 py-2.5 border-branding-purple/40 text-white hover:bg-branding-purple/10 font-medium backdrop-blur-sm">
                  <Code className="mr-1.5 h-3.5 w-3.5" /> View Documentation
                </Button>
              </Link>
            </div>
          </div>

          {/* Bot Preview - 3D mouse-tilt */}
          <div className={`relative flex justify-center lg:justify-end transition-all duration-1000 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <BotPreview3D />
          </div>
        </div>
        
        {/* Floating security icons */}
        <div className="absolute top-1/2 left-8 transform -translate-y-1/2 hidden lg:block">
          <div className="relative animate-float-subtle">
            <div className="w-20 h-20 border border-branding-red/20 rounded-full animate-spin-slow opacity-30"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <div className="p-2 rounded-lg bg-branding-dark/60 backdrop-blur-sm border border-branding-red/20">
                <Lock className="text-branding-red h-4 w-4" />
              </div>
            </div>
          </div>
        </div>
        
        {/* right floating icon hidden , bot preview occupies that area */}
      </section>
      
      {/* Enhanced Security Stats Section */}
      <section 
        ref={statsAnim.ref}
        className={`py-6 md:py-8 px-4 relative z-10 ${statsAnim.isVisible ? '' : 'scroll-hidden'}`}
      >
        <div className="container mx-auto max-w-5xl">
          <div className={`grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4 ${statsAnim.isVisible ? 'animate-scroll-fade-up' : ''}`}>
            <StatsCounter 
              liveData={serverData?.server_count}
              suffix="+" 
              label="Servers Protected" 
              className="glass-card p-3 md:p-4 cyber-glow transition-all duration-500 hover:scale-105 hover:border-branding-red/40"
              color="red"
            />
            <StatsCounter 
              end={80000} 
              suffix="+" 
              label="Attacks Prevented" 
              className="glass-card p-3 md:p-4 cyber-glow transition-all duration-500 hover:scale-105 hover:border-branding-purple/40"
              color="purple"
            />
            <StatsCounter 
              end={99.9} 
              suffix="%" 
              label="Uptime Guarantee" 
              className="glass-card p-3 md:p-4 cyber-glow transition-all duration-500 hover:scale-105 hover:border-branding-red/40"
              color="red"
            />
            <StatsCounter 
              end={24} 
              suffix="/7" 
              label="Active Monitoring" 
              className="glass-card p-3 md:p-4 cyber-glow transition-all duration-500 hover:scale-105 hover:border-branding-purple/40"
              color="purple"
            />
          </div>
        </div>
      </section>
      
      {/* Tech Specifications */}
      <TechSpecs />
      
      {/* Features Section */}
      <section 
        ref={featuresAnim.ref}
        id="features" 
        className={`py-8 md:py-12 px-4 relative z-10 ${featuresAnim.isVisible ? '' : 'scroll-hidden'}`}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-branding-purple/5 to-transparent pointer-events-none" />
        
        <div className="container mx-auto relative max-w-6xl">
          <div className={`text-center mb-8 md:mb-10 ${featuresAnim.isVisible ? 'animate-scroll-fade-up' : ''}`}>
            <div className="inline-block px-3 py-1 rounded-full bg-branding-purple/10 border border-branding-purple/20 text-branding-purple text-xs mb-3">
              Advanced Features
            </div>
            <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-2">
              <TypewriterText 
                text="Advanced" 
                className="inline-block text-gradient-red" 
                delay={200} 
                speed={100} 
              />{" "}
              <span className="text-gradient-purple">Security Suite</span>
            </h2>
            <div className="w-20 h-0.5 bg-gradient-to-r from-branding-red via-branding-purple to-branding-red mx-auto mb-3 rounded-full"></div>
            <p className="text-xs md:text-sm text-gray-500 max-w-2xl mx-auto">
              Military-grade protection algorithms engineered for Discord's ecosystem.
            </p>
          </div>
          
          <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 ${featuresAnim.isVisible ? 'animate-scroll-fade-up delay-200' : ''}`}>
            <FeatureCard 
              title="Quantum Anti-Nuke" 
              description="Next-generation protection using quantum-inspired algorithms to neutralize server nuke attempts."
              icon={<Shield className="text-branding-red h-4 w-4" />}
              className="hover:scale-105 transition-all duration-500 hover:border-branding-red/40"
            />
            
            <FeatureCard 
              title="Neural Automod" 
              description="AI-powered content filtering that evolves and adapts to new threat patterns automatically."
              icon={<Bell className="text-branding-purple h-4 w-4" />}
              className="hover:scale-105 transition-all duration-500 hover:border-branding-purple/40"
            />
            
            <FeatureCard 
              title="Social Shield" 
              description="Advanced behavioral analysis to detect and prevent social engineering attacks."
              icon={<Gift className="text-branding-red h-4 w-4" />}
              className="hover:scale-105 transition-all duration-500 hover:border-branding-red/40"
            />
            
            <FeatureCard 
              title="Stealth Mode" 
              description="Invisible security monitoring without disrupting normal server operations."
              icon={<MessageSquare className="text-branding-purple h-4 w-4" />}
              className="hover:scale-105 transition-all duration-500 hover:border-branding-purple/40"
            />
          </div>
        </div>
      </section>
      
      {/* Testimonials */}
      <TestimonialCarousel />
      
      {/* Security Focus Section with scroll animation */}
      <section 
        ref={securityAnim.ref}
        className={`py-12 md:py-20 px-4 relative z-10 ${securityAnim.isVisible ? '' : 'scroll-hidden'}`}
      >
        <div className="container mx-auto">
          <div className={`glass-card p-6 md:p-10 lg:p-12 border-branding-purple/30 relative overflow-hidden cyber-glow ${securityAnim.isVisible ? 'animate-scroll-scale' : ''}`}>
            {/* Decorative elements */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-branding-red via-branding-purple to-branding-red"></div>
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-branding-purple/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-branding-red/10 rounded-full blur-3xl" />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center relative">
              <div className={securityAnim.isVisible ? 'animate-scroll-fade-left delay-200' : ''}>
                <div className="inline-block px-3 py-1 rounded-full bg-branding-red/10 border border-branding-red/20 text-branding-red text-xs mb-4">
                  Real-Time Protection
                </div>
                <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-6 text-white">
                  <TypewriterText 
                    text="Real-Time" 
                    className="inline-block" 
                    delay={500} 
                    speed={120} 
                  />{" "}
                  <span className="text-gradient-red">Threat Intelligence</span>
                </h3>
                <p className="text-gray-400 mb-6 text-sm md:text-base leading-relaxed">
                  Our advanced threat detection system processes over 1 million events per second, 
                  utilizing machine learning algorithms trained on billions of Discord interactions 
                  to identify and neutralize threats before they impact your community.
                </p>
                <ul className="space-y-4">
                  {[
                    { text: "Sub-millisecond threat detection and response", icon: Zap },
                    { text: "Behavioral pattern analysis and anomaly detection", icon: Activity },
                    { text: "Cross-platform threat intelligence sharing", icon: Server },
                    { text: "Forensic-grade audit trails and compliance reporting", icon: Database }
                  ].map((item, index) => (
                    <li key={index} className="flex items-start group">
                      <div className="bg-gradient-to-br from-branding-purple/20 to-branding-red/20 p-2 rounded-lg mr-4 group-hover:from-branding-purple/30 group-hover:to-branding-red/30 transition-all">
                        <item.icon className="text-branding-purple h-4 w-4" />
                      </div>
                      <span className="text-sm md:text-base text-gray-400 group-hover:text-white transition-colors">{item.text}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  <Link to="/features">
                    <Button variant="outline" className="px-8 py-3 text-sm md:text-base border-branding-red/40 text-white hover:bg-branding-red/10 font-semibold">
                      Explore Advanced Features
                    </Button>
                  </Link>
                </div>
              </div>
              
              <div className={`relative ${securityAnim.isVisible ? 'animate-scroll-fade-right delay-400' : ''}`}>
                <div className="relative rounded-2xl overflow-hidden border border-branding-red/30 backdrop-blur-sm">
                  <div className="absolute inset-0 bg-gradient-to-br from-branding-red/10 to-branding-purple/10"></div>
                  <div className="glass-card p-5 sm:p-6 md:p-8 space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center space-x-3 text-xs sm:text-sm text-branding-red">
                        <AlertTriangle className="h-5 w-5 animate-pulse flex-shrink-0" />
                        <div className="font-semibold">CRITICAL SECURITY ALERT</div>
                      </div>
                      <div className="bg-red-500/20 px-3 py-1 rounded-full text-xs text-red-300 animate-pulse">
                        LIVE
                      </div>
                    </div>
                    <h4 className="text-lg sm:text-xl md:text-2xl font-bold leading-tight text-white">Advanced Persistent Threat Detected</h4>
                    <div className="text-xs sm:text-sm text-gray-500">Coordinated attack pattern identified • Risk Level: HIGH</div>
                    <div className="bg-branding-darker/80 p-4 rounded-xl text-xs sm:text-sm space-y-2 border border-branding-purple/10">
                      <div className="break-words"><span className="text-gray-500">Source:</span> <span className="text-white font-mono text-xs">Multiple compromised accounts</span></div>
                      <div className="break-words"><span className="text-gray-500">Pattern:</span> <span className="text-white">Mass permission escalation attempt</span></div>
                      <div className="break-words"><span className="text-gray-500">Impact:</span> <span className="text-white">Server takeover prevention - 15 accounts quarantined</span></div>
                    </div>
                    <div className="space-y-2">
                      {["Threat neutralized in 0.23 seconds", "Server permissions restored", "Forensic report generated"].map((text, i) => (
                        <div key={i} className="flex items-center space-x-2 text-green-400 text-xs sm:text-sm">
                          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse flex-shrink-0"></div>
                          <span>✓ {text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-branding-purple/20 rounded-full blur-2xl animate-pulse"></div>
                <div className="absolute -top-6 -left-6 w-24 h-24 bg-branding-red/20 rounded-full blur-xl animate-pulse delay-500"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Enhanced CTA Section */}
      <section 
        ref={ctaAnim.ref}
        className={`py-8 md:py-12 px-4 relative z-10 ${ctaAnim.isVisible ? '' : 'scroll-hidden'}`}
      >
        <div className="container mx-auto max-w-4xl">
          <div className={`glass-card p-6 md:p-8 text-center border-branding-red/30 relative overflow-hidden ${ctaAnim.isVisible ? 'animate-scroll-scale' : ''}`}>
            <div className="absolute inset-0 bg-gradient-to-r from-branding-red/5 via-branding-purple/5 to-branding-red/5 animate-gradient-x"></div>
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-branding-purple/50 to-transparent"></div>
            
            <div className="relative z-10">
              <div className="mb-5">
                <div className="inline-block p-2.5 bg-gradient-to-br from-branding-red/20 to-branding-purple/20 rounded-xl mb-4 border border-branding-purple/20">
                  <img 
                    src="/bravers-logo-circle.png"
                    alt="Bravers red logo"
                    className="h-10 w-10 object-contain"
                  />
                </div>
                <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-2">
                  Join the Elite <span className="text-gradient-purple">Security Network</span>
                </h2>
                <p className="text-xs md:text-sm text-gray-500 mb-5 max-w-xl mx-auto">
                  Deploy enterprise-grade protection in under 60 seconds. 
                  Join thousands of Discord communities already secured by Bravers.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row justify-center gap-3 mb-6">
                <a 
                  href="https://discord.com/oauth2/authorize?client_id=1196511938323173479&permissions=8&response_type=code&redirect_uri=https%3A%2F%2Fdiscord.gg%2FGcPyHcG6xE&scope=guilds+bot+applications.commands"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative group"
                >
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-branding-red via-branding-purple to-branding-red rounded-lg blur-sm opacity-50 group-hover:opacity-80 transition duration-500 animate-gradient-x"></div>
                  <Button className="relative w-full sm:w-auto text-sm px-6 py-3 bg-branding-darker/90 hover:bg-branding-dark border border-branding-red/40 text-white font-medium backdrop-blur-sm">
                    <Lock className="mr-2 h-4 w-4" /> Deploy Now - Free Forever
                  </Button>
                </a>
                <a 
                  href="https://discord.gg/GcPyHcG6xE"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" className="w-full sm:w-auto text-sm px-6 py-3 border-branding-purple/40 text-white hover:bg-branding-purple/20 font-medium backdrop-blur-sm">
                    Enterprise Support
                  </Button>
                </a>
              </div>
              
              <div className="flex flex-wrap justify-center items-center gap-3 text-xs text-gray-500">
                {[
                  { icon: Shield, text: "99.99% Uptime SLA", color: "text-green-500" },
                  { icon: Lock, text: "Enterprise Encryption", color: "text-blue-500" },
                  { icon: Star, text: "24/7 Expert Support", color: "text-yellow-500" }
                ].map((item, i) => (
                  <div key={i} className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-branding-dark/40 border border-branding-purple/10">
                    <item.icon className={`h-3 w-3 ${item.color}`} />
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
};

export default Index;
