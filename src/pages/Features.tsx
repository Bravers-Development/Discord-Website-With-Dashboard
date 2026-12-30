
import React from 'react';
import { Helmet } from 'react-helmet';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import TechSpecs from '@/components/TechSpecs';
import { Shield, Zap, Bot, Users, Music, GamepadIcon, MessageSquare, Gift, Lock, Eye, Wrench, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import FeatureCard from '@/components/FeatureCard';

const Features = () => {
  const coreFeatures = [
    {
      icon: <Shield className="w-8 h-8 text-branding-red" />,
      title: "Enterprise Security Suite",
      description: "Military-grade anti-nuke protection with real-time threat detection, automated response protocols, and intelligent whitelist management systems.",
      stats: "99.9% Threat Prevention",
      tech: "AI-Powered Defense Matrix"
    },
    {
      icon: <Zap className="w-8 h-8 text-branding-purple" />,
      title: "Quantum Performance Engine",
      description: "Sub-millisecond response times powered by distributed edge computing architecture and optimized machine learning algorithms.",
      stats: "<0.3ms Response Time",
      tech: "Quantum Edge Computing"
    },
    {
      icon: <Bot className="w-8 h-8 text-branding-red" />,
      title: "Neural Command System",
      description: "200+ intelligent commands with context-aware processing, adaptive learning capabilities, and enterprise-grade automation frameworks.",
      stats: "200+ Smart Commands",
      tech: "Neural Processing Unit"
    }
  ];

  const securityFeatures = [
    {
      category: "Anti-Nuke Defense Matrix",
      icon: <Shield className="w-6 h-6" />,
      features: [
        "Real-time admin activity monitoring with behavioral analysis",
        "Automated threat neutralization with instant response protocols",
        "Intelligent whitelist system with granular permission controls",
        "Night-mode security lockdown with automated restoration"
      ],
      commands: ["?antinuke enable", "?whitelist @user", "?nightmode enable"]
    },
    {
      category: "Advanced Moderation AI",
      icon: <Eye className="w-6 h-6" />,
      features: [
        "Context-aware content filtering with machine learning",
        "Automated punishment escalation with appeal systems",
        "Smart spam detection with behavioral pattern recognition",
        "Comprehensive audit trails with forensic capabilities"
      ],
      commands: ["?automod enable", "?automod punishment", "?automod config"]
    },
    {
      category: "Privilege Management System",
      icon: <Users className="w-6 h-6" />,
      features: [
        "Granular permission delegation with security boundaries",
        "Role-based access control with inheritance models",
        "Dynamic privilege escalation with approval workflows",
        "Multi-factor authentication for sensitive operations"
      ],
      commands: ["?extraowner set @user", "?setup staff @role", "?setup reqrole @role"]
    },
    {
      category: "Automation & Intelligence",
      icon: <Wrench className="w-6 h-6" />,
      features: [
        "Custom reaction triggers with natural language processing",
        "Intelligent welcome systems with personalization",
        "Automated role assignment with criteria matching",
        "Event-driven workflows with conditional logic"
      ],
      commands: ["?react add [trigger]", "?setup create <name>", "?welcome set"]
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-branding-darker text-white">
      <Helmet>
        <title>Features | Bravers Discord Bot - 200+ Commands & Enterprise Security</title>
        <meta name="description" content="Explore Bravers Bot's 200+ intelligent commands including anti-nuke protection, AI automod, music player, giveaways, and enterprise-grade server management." />
        <link rel="canonical" href="https://braversbot.vercel.app/features" />
        <meta property="og:title" content="Features | Bravers Discord Bot" />
        <meta property="og:description" content="200+ intelligent commands with enterprise security, music, giveaways & moderation." />
        <meta property="og:url" content="https://braversbot.vercel.app/features" />
      </Helmet>
      <Navbar />

      <section className="relative overflow-hidden px-4 pb-8 pt-20 md:pb-12 md:pt-24">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(153,51,255,0.17),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(255,0,51,0.18),transparent_28%)]" />
        <div className="container relative z-10 mx-auto">
          <div className="mx-auto max-w-5xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-branding-purple/30 bg-branding-purple/10 px-3 py-1.5 text-xs font-medium text-branding-purple md:text-sm">
              <Star className="h-3.5 w-3.5 md:h-4 md:w-4" />
              Enterprise-Grade Discord Intelligence
            </div>
            <h1 className="mb-4 text-3xl font-black tracking-tight text-white md:text-5xl lg:text-6xl">
              Next-Gen Discord <span className="text-branding-purple">Automation</span>
            </h1>
            <p className="mx-auto max-w-3xl text-sm leading-relaxed text-gray-300 md:text-lg">
              Experience the future of server management with our
              <span className="font-semibold text-white"> 200+ intelligent commands</span>
              powered by enterprise-grade infrastructure and next-level automation.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-gray-300 md:text-sm">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />99.99% Uptime SLA
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-branding-purple" />Global Edge Network
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-branding-red" />Quantum Processing
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-8 md:py-12">
        <div className="container mx-auto">
          <div className="mb-8 text-center md:mb-10">
            <h2 className="text-2xl font-bold tracking-tight text-white md:text-4xl">Core Architecture</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-gray-300 md:text-base">
              Built with enterprise-grade technologies and optimized for maximum performance.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {coreFeatures.map((feature, index) => (
              <div key={index} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.04] via-branding-darker/80 to-branding-dark/90 p-5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)] transition-all duration-300 hover:-translate-y-1 hover:border-branding-purple/40 hover:shadow-[0_25px_60px_-20px_rgba(153,51,255,0.4)]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(153,51,255,0.18),transparent_38%),radial-gradient(circle_at_bottom_right,rgba(255,0,51,0.12),transparent_36%)]" />
                <div className="relative z-10">
                  <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-branding-purple/25 bg-white/[0.04]">
                    {React.cloneElement(feature.icon, { className: 'w-7 h-7 md:w-8 md:h-8', })}
                  </div>
                  <h3 className="mb-3 text-lg font-semibold text-white md:text-xl">{feature.title}</h3>
                  <p className="mb-4 text-sm leading-relaxed text-gray-300">{feature.description}</p>
                  <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs md:text-sm">
                    <span className="font-medium text-branding-purple">{feature.stats}</span>
                    <span className="text-gray-400">{feature.tech}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <TechSpecs />

      <section className="px-4 py-8 md:py-12 lg:py-16">
        <div className="container mx-auto">
          <div className="grid items-center gap-6 lg:grid-cols-2">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-branding-red/30 bg-branding-red/10 px-3 py-1.5 text-xs font-medium text-branding-red">
                <Shield className="h-3.5 w-3.5" />Advanced Security
              </div>
              <h2 className="mb-4 text-2xl font-bold text-white md:text-4xl">Quantum Security Engine</h2>
              <p className="mb-5 max-w-xl text-sm leading-relaxed text-gray-300 md:text-base">
                Our proprietary security engine processes over 1 million events per second,
                utilizing advanced machine learning algorithms to detect and neutralize threats in real time.
              </p>
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-branding-darker/80 p-4 font-mono text-[11px] text-gray-300 shadow-[0_20px_45px_-20px_rgba(0,0,0,0.65)] md:text-xs">
                <div className="mb-2 text-emerald-400"># Neural threat detection matrix</div>
                <div>@quantum_cache.memoize(ttl=0.001)</div>
                <div>def analyze_threat(vec, ctx):</div>
                <div className="ml-4">return (λ: threat_ai.predict(</div>
                <div className="ml-8">np.vectorize(vec) @ ctx.weights</div>
                <div className="ml-4">) {'>'} CRITICAL_THRESHOLD and deploy_countermeasures.delay(vec))()</div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-branding-darker via-branding-dark/80 to-branding-darker p-5 shadow-[0_25px_60px_-20px_rgba(153,51,255,0.35)] md:p-7">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-branding-red/20 bg-branding-red/10 md:h-20 md:w-20">
                  <Shield className="h-8 w-8 text-branding-red md:h-10 md:w-10" />
                </div>
                <h3 className="mb-4 text-xl font-semibold text-white md:text-2xl">Security Command Center</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
                    <div className="text-lg font-bold text-branding-red md:text-2xl">99.9%</div>
                    <div className="text-xs text-gray-400">Threat Prevention</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
                    <div className="text-lg font-bold text-branding-purple md:text-2xl">0.1ms</div>
                    <div className="text-xs text-gray-400">Response Time</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
                    <div className="text-lg font-bold text-emerald-400 md:text-2xl">24/7</div>
                    <div className="text-xs text-gray-400">Monitoring</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
                    <div className="text-lg font-bold text-branding-red md:text-2xl">∞</div>
                    <div className="text-xs text-gray-400">Scalability</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-branding-dark/70 px-4 py-8 md:py-12 lg:py-16">
        <div className="container mx-auto">
          <div className="mb-8 text-center md:mb-12">
            <h2 className="text-2xl font-bold text-white md:text-4xl">Command Arsenal</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-gray-300 md:text-base">
              Professional-grade command suite designed for enterprise Discord server management.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {securityFeatures.map((category, index) => (
              <div key={index} className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.04] to-branding-darker p-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)] md:p-5">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-branding-purple/25 bg-branding-purple/10">
                    {React.cloneElement(category.icon, { className: 'w-5 h-5 md:w-6 md:h-6' })}
                  </div>
                  <h3 className="text-base font-semibold text-white md:text-xl">{category.category}</h3>
                </div>
                <ul className="space-y-3 pb-4">
                  {category.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-3 text-sm text-gray-300">
                      <span className="mt-2 h-2 w-2 flex-none rounded-full bg-branding-purple" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="rounded-xl border border-white/10 bg-branding-darker/80 p-3">
                  <div className="mb-2 text-[10px] uppercase tracking-[0.12em] text-gray-400">Key Commands</div>
                  <div className="flex flex-wrap gap-2">
                    {category.commands.map((cmd, cmdIndex) => (
                      <span key={cmdIndex} className="rounded-full border border-branding-purple/30 bg-branding-purple/10 px-2 py-1 font-mono text-[10px] text-branding-purple md:text-xs">
                        {cmd}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-8 md:py-12 lg:py-16">
        <div className="container mx-auto text-center">
          <h2 className="mb-8 text-2xl font-bold text-white md:text-4xl">Enterprise Metrics</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.04] to-branding-darker p-4 md:p-6">
              <div className="text-3xl font-black text-branding-purple md:text-5xl">200+</div>
              <div className="mt-2 text-xs text-gray-300 md:text-sm">Smart Commands</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.04] to-branding-darker p-4 md:p-6">
              <div className="text-3xl font-black text-branding-red md:text-5xl">1M+</div>
              <div className="mt-2 text-xs text-gray-300 md:text-sm">Events/Second</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.04] to-branding-darker p-4 md:p-6">
              <div className="text-3xl font-black text-branding-purple md:text-5xl">0.1ms</div>
              <div className="mt-2 text-xs text-gray-300 md:text-sm">Avg Response</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.04] to-branding-darker p-4 md:p-6">
              <div className="text-3xl font-black text-branding-red md:text-5xl">99.99%</div>
              <div className="mt-2 text-xs text-gray-300 md:text-sm">Uptime SLA</div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-10 md:py-14 lg:py-20">
        <div className="container mx-auto text-center">
          <div className="rounded-[2rem] border border-branding-purple/20 bg-gradient-to-r from-branding-purple/10 via-branding-darker to-branding-red/10 p-6 md:p-10">
            <h2 className="mb-4 text-2xl font-bold text-white md:text-4xl">Deploy Enterprise Excellence</h2>
            <p className="mx-auto mb-6 max-w-3xl text-sm leading-relaxed text-gray-300 md:text-lg">
              Join the elite tier of Discord servers powered by Bravers' quantum-enhanced infrastructure and next-generation automation.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a href="https://discord.com/oauth2/authorize?client_id=1196511938323173479&permissions=8&response_type=code&redirect_uri=https%3A%2F%2Fdiscord.gg%2FGcPyHcG6xE&scope=guilds+bot+applications.commands" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="bg-gradient-to-r from-branding-red to-branding-purple px-6 py-5 text-sm font-semibold text-white hover:opacity-95 md:text-base">
                  Deploy Bravers Now
                </Button>
              </a>
              <a href="/docs">
                <Button variant="outline" size="lg" className="border-branding-purple/40 bg-branding-dark/50 px-6 py-5 text-sm font-semibold text-branding-purple hover:bg-branding-purple hover:text-white md:text-base">
                  Explore Documentation
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Features;
