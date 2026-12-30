import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from "@/components/ui/badge";
import { 
  Globe, 
  Users, 
  Server, 
  Shield, 
  Zap, 
  CheckCircle, 
  ArrowRight,
  Star,
  Rocket,
  Sparkles,
  Crown,
  Headphones,
  Award,
  Heart,
  ExternalLink
} from 'lucide-react';

interface Partner {
  name: string;
  logo: string;
  description: string;
  website: string;
  discord: string;
  gradient: string;
  glowColor: string;
  stats: { label: string; value: string; icon: React.ReactNode }[];
  features: string[];
  tagline: string;
}

const Partnership = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [hoveredPartner, setHoveredPartner] = useState<number | null>(null);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const partners: Partner[] = [
    {
      name: 'Orihost',
      logo: '/orihost-logo.png',
      description: 'Orihost provides the best free hosting for Discord bots with 8,500+ registered users, 99.9% uptime, and a thriving Discord community.',
      website: 'https://orihost.com',
      discord: 'https://discord.gg/orihost-com-24-7-free-hosting-1157346452650070136',
      gradient: 'from-orange-500 via-amber-500 to-yellow-500',
      glowColor: 'orange',
      stats: [
        { label: 'Users', value: '8,500+', icon: <Users className="h-3.5 w-3.5" /> },
        { label: 'Uptime', value: '99.9%', icon: <Zap className="h-3.5 w-3.5" /> },
        { label: 'Reviews', value: '70+', icon: <Star className="h-3.5 w-3.5" /> },
        { label: 'Servers', value: '2,350+', icon: <Server className="h-3.5 w-3.5" /> }
      ],
      features: ['Free Bot Hosting', '24/7 Support', 'Easy Deploy', 'Premium Infra'],
      tagline: 'Reliable & Free'
    },
    {
      name: 'OptikLink',
      logo: '/optiklink-logo.png',
      description: 'OptikLink is a community-driven hosting platform with one mission: make high-quality hosting accessible to everyone with free and premium options.',
      website: 'https://optiklink.com',
      discord: 'https://discord.gg/optiklink-free-hosting-795058524874473492',
      gradient: 'from-cyan-500 via-blue-500 to-indigo-500',
      glowColor: 'cyan',
      stats: [
        { label: 'Users', value: '144K+', icon: <Users className="h-3.5 w-3.5" /> },
        { label: 'Servers', value: '1,560+', icon: <Server className="h-3.5 w-3.5" /> },
        { label: 'Discord', value: '101K+', icon: <Heart className="h-3.5 w-3.5" /> },
        { label: 'Plans', value: 'Free+Paid', icon: <Crown className="h-3.5 w-3.5" /> }
      ],
      features: ['Game Servers', 'Web Hosting', 'Auto Deploy', 'Global Network'],
      tagline: 'Community-Driven'
    }
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Bravers Bot",
    "url": "https://braversbot.vercel.app/partnership",
    "logo": "https://braversbot.vercel.app/bravers-logo.png",
    "description": "Bravers Bot hosting partners - Orihost and OptikLink providing free Discord bot hosting",
    "partner": [
      {
        "@type": "Organization",
        "name": "Orihost",
        "url": "https://orihost.com",
        "description": "Free hosting provider with 8,500+ registered users"
      },
      {
        "@type": "Organization",
        "name": "OptikLink",
        "url": "https://optiklink.com",
        "description": "Community-driven hosting platform with 144,000+ users"
      }
    ]
  };

  return (
    <>
      <Helmet>
        <title>Official Hosting Partners - Orihost & OptikLink | Bravers Bot</title>
        <meta name="title" content="Official Hosting Partners - Orihost & OptikLink | Bravers Bot" />
        <meta name="description" content="Bravers Bot is proudly partnered with Orihost and OptikLink for reliable free Discord bot hosting. Join thousands of users with 99.9% uptime and 24/7 support." />
        <meta name="keywords" content="orihost, optiklink, free hosting, best free hosting, discord bot hosting, free discord bot hosting, game server hosting, web hosting free" />
        
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://braversbot.vercel.app/partnership" />
        <meta property="og:title" content="Official Hosting Partners - Orihost & OptikLink | Bravers Bot" />
        <meta property="og:description" content="Bravers Bot partners with Orihost and OptikLink for the best free Discord bot hosting." />

        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="https://braversbot.vercel.app/partnership" />
        <meta property="twitter:title" content="Official Hosting Partners - Orihost & OptikLink | Bravers Bot" />
        <meta property="twitter:description" content="Free Discord bot hosting with 99.9% uptime and 24/7 support." />
        
        <link rel="canonical" href="https://braversbot.vercel.app/partnership" />
        
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>
      
      <div className="min-h-screen bg-branding-darker relative overflow-hidden">
        {/* Animated Grid Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]"></div>
          
          {/* Floating Orbs */}
          <div className="absolute top-20 left-[10%] w-64 h-64 md:w-96 md:h-96 bg-gradient-to-r from-orange-500/20 to-amber-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-[10%] w-64 h-64 md:w-96 md:h-96 bg-gradient-to-r from-cyan-500/20 to-blue-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] md:w-[700px] md:h-[700px] bg-gradient-to-r from-branding-red/10 to-transparent rounded-full blur-3xl"></div>
          
          {/* Animated Lines */}
          <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="line-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="transparent" />
                <stop offset="50%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="transparent" />
              </linearGradient>
            </defs>
            <line x1="0" y1="30%" x2="100%" y2="30%" stroke="url(#line-gradient)" strokeWidth="1" className="animate-pulse" />
            <line x1="0" y1="70%" x2="100%" y2="70%" stroke="url(#line-gradient)" strokeWidth="1" className="animate-pulse" style={{animationDelay: '0.5s'}} />
          </svg>
        </div>

        <Navbar />
        
        <div className="pt-16 md:pt-20 pb-8 md:pb-12 relative z-10">
          <div className="container mx-auto px-4">
            {/* Hero Section */}
            <header className={`text-center mb-8 md:mb-12 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              {/* Floating Badge */}
              <div className="inline-flex items-center space-x-2 mb-4 md:mb-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-branding-red to-orange-500 rounded-full blur-md opacity-60 animate-pulse"></div>
                  <div className="relative bg-black/50 backdrop-blur-xl p-2 rounded-full border border-branding-red/50">
                    <Crown className="h-4 w-4 md:h-5 md:w-5 text-branding-red" />
                  </div>
                </div>
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-branding-red/30 to-orange-500/30 rounded-full blur-sm"></div>
                  <Badge className="relative bg-black/60 backdrop-blur-xl text-white px-3 md:px-4 py-1 text-[10px] md:text-xs font-bold border border-branding-red/40 tracking-wider">
                    ✦ OFFICIAL PARTNERS ✦
                  </Badge>
                </div>
              </div>
              
              {/* Main Title */}
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-3 md:mb-4 leading-tight tracking-tight">
                <span className="relative">
                  <span className="absolute inset-0 blur-2xl bg-gradient-to-r from-branding-red to-orange-500 opacity-30"></span>
                  <span className="relative text-gradient-red">Bravers Bot</span>
                </span>
                <span className="text-white"> × </span>
                <br className="sm:hidden" />
                <span className="bg-gradient-to-r from-orange-400 via-white to-cyan-400 bg-clip-text text-transparent">
                  Premium Hosting
                </span>
              </h1>
              
              <p className="text-xs sm:text-sm md:text-base text-gray-400 max-w-xl mx-auto mb-6 md:mb-8 leading-relaxed px-4">
                Powered by industry-leading hosting partners for 
                <span className="text-white font-medium"> 24/7 reliability</span> and 
                <span className="text-white font-medium"> maximum performance</span>
              </p>

              {/* Partner Logos Orbiting */}
              <div className="flex flex-wrap justify-center items-center gap-4 md:gap-8 mb-6 md:mb-8">
                {partners.map((partner, index) => (
                  <div 
                    key={index} 
                    className="relative group cursor-pointer"
                    onMouseEnter={() => setHoveredPartner(index)}
                    onMouseLeave={() => setHoveredPartner(null)}
                  >
                    <div className={`absolute -inset-3 bg-gradient-to-r ${partner.gradient} rounded-2xl blur-xl opacity-0 group-hover:opacity-40 transition-all duration-500`}></div>
                    <div className={`relative bg-black/40 backdrop-blur-xl p-3 md:p-4 rounded-xl border border-white/10 group-hover:border-white/30 transition-all duration-300 ${hoveredPartner === index ? 'scale-110' : 'scale-100'}`}>
                      <img 
                        src={partner.logo} 
                        alt={`${partner.name} Logo`}
                        className="h-10 md:h-14 w-auto filter drop-shadow-2xl"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6 text-gray-500 text-[10px] md:text-xs">
                <div className="flex items-center gap-1.5">
                  <Shield className="h-3 w-3 md:h-3.5 md:w-3.5 text-green-500" />
                  <span>Enterprise Security</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Zap className="h-3 w-3 md:h-3.5 md:w-3.5 text-yellow-500" />
                  <span>99.9% Uptime</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Heart className="h-3 w-3 md:h-3.5 md:w-3.5 text-branding-red fill-current" />
                  <span>245K+ Users Trust Us</span>
                </div>
              </div>
            </header>

            {/* Partners Grid */}
            <section className="mb-12 md:mb-16">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 max-w-5xl mx-auto">
                {partners.map((partner, index) => (
                  <div 
                    key={index}
                    className={`group relative transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}
                    style={{ transitionDelay: `${index * 200}ms` }}
                  >
                    {/* Card Glow Effect */}
                    <div className={`absolute -inset-0.5 bg-gradient-to-r ${partner.gradient} rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity duration-500`}></div>
                    
                    {/* Main Card */}
                    <div className="relative bg-black/60 backdrop-blur-xl rounded-2xl border border-white/10 group-hover:border-white/20 overflow-hidden transition-all duration-300">
                      {/* Top Gradient Line */}
                      <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r ${partner.gradient}`}></div>
                      
                      {/* Scanning Line Effect */}
                      <div className={`absolute top-0 left-0 right-0 h-20 bg-gradient-to-b ${partner.gradient.replace('from-', 'from-').replace('to-', 'to-')} opacity-0 group-hover:opacity-10 transition-opacity`}></div>
                      
                      <div className="p-4 md:p-6">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className={`relative p-2 md:p-3 rounded-xl bg-gradient-to-br ${partner.gradient} bg-opacity-20`}>
                              <div className="absolute inset-0 bg-black/50 rounded-xl"></div>
                              <img 
                                src={partner.logo} 
                                alt={partner.name}
                                className="relative h-8 md:h-10 w-auto filter drop-shadow-lg"
                              />
                            </div>
                            <div>
                              <h2 className="text-lg md:text-xl font-bold text-white tracking-tight">{partner.name}</h2>
                              <p className={`text-[10px] md:text-xs bg-gradient-to-r ${partner.gradient} bg-clip-text text-transparent font-semibold`}>
                                {partner.tagline}
                              </p>
                            </div>
                          </div>
                          <div className="relative">
                            <div className={`absolute inset-0 bg-gradient-to-r ${partner.gradient} blur-sm opacity-50`}></div>
                            <Badge className="relative bg-black/80 text-white text-[8px] md:text-[10px] px-2 py-0.5 border-0 font-bold">
                              PARTNER
                            </Badge>
                          </div>
                        </div>

                        {/* Description */}
                        <p className="text-gray-400 text-xs md:text-sm mb-4 leading-relaxed line-clamp-2">
                          {partner.description}
                        </p>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-4 gap-2 mb-4">
                          {partner.stats.map((stat, statIndex) => (
                            <div 
                              key={statIndex} 
                              className="relative group/stat"
                            >
                              <div className="absolute inset-0 bg-white/5 rounded-lg group-hover/stat:bg-white/10 transition-colors"></div>
                              <div className="relative p-2 md:p-2.5 text-center">
                                <div className={`flex items-center justify-center mb-1 bg-gradient-to-r ${partner.gradient} bg-clip-text text-transparent`}>
                                  {stat.icon}
                                </div>
                                <div className="text-white text-xs md:text-sm font-bold">{stat.value}</div>
                                <div className="text-gray-500 text-[8px] md:text-[10px] truncate">{stat.label}</div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Features */}
                        <div className="flex flex-wrap gap-1.5 md:gap-2 mb-4">
                          {partner.features.map((feature, featureIndex) => (
                            <span 
                              key={featureIndex} 
                              className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded-full text-[10px] md:text-xs text-gray-300"
                            >
                              <CheckCircle className="h-2.5 w-2.5 md:h-3 md:w-3 text-green-500" />
                              {feature}
                            </span>
                          ))}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2 md:gap-3">
                          <a href={partner.website} target="_blank" rel="noopener noreferrer" className="flex-1">
                            <Button className={`w-full bg-gradient-to-r ${partner.gradient} hover:opacity-90 text-white font-bold text-xs md:text-sm py-2 md:py-2.5 rounded-xl border-0 shadow-lg`}>
                              <Globe className="mr-1.5 h-3.5 w-3.5 md:h-4 md:w-4" />
                              Visit Site
                              <ExternalLink className="ml-1.5 h-2.5 w-2.5 md:h-3 md:w-3" />
                            </Button>
                          </a>
                          <a href={partner.discord} target="_blank" rel="noopener noreferrer" className="flex-1">
                            <Button variant="outline" className="w-full bg-white/5 border-white/20 hover:bg-white/10 hover:border-white/30 text-white font-bold text-xs md:text-sm py-2 md:py-2.5 rounded-xl">
                              <Users className="mr-1.5 h-3.5 w-3.5 md:h-4 md:w-4" />
                              Discord
                            </Button>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Why Choose Section */}
            <section className={`mb-12 md:mb-16 transition-all duration-1000 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="text-center mb-6 md:mb-8">
                <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-2">
                  <span className="text-white">Why We Partner With</span>{" "}
                  <span className="text-gradient-red">The Best</span>
                </h2>
                <p className="text-xs md:text-sm text-gray-500 max-w-lg mx-auto">
                  Our partners share our commitment to reliability and community-first values
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 max-w-3xl mx-auto">
                {[
                  {
                    icon: Shield,
                    title: 'Enterprise Grade',
                    description: '99.9% uptime with premium servers',
                    gradient: 'from-green-500 to-emerald-500'
                  },
                  {
                    icon: Headphones,
                    title: '24/7 Support',
                    description: 'Active communities ready to help',
                    gradient: 'from-blue-500 to-cyan-500'
                  },
                  {
                    icon: Rocket,
                    title: 'Free Options',
                    description: 'Quality hosting without the cost',
                    gradient: 'from-purple-500 to-pink-500'
                  }
                ].map((feature, index) => (
                  <div 
                    key={index} 
                    className="group relative"
                  >
                    <div className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} rounded-xl blur opacity-0 group-hover:opacity-20 transition-opacity`}></div>
                    <div className="relative bg-black/40 backdrop-blur-xl p-4 md:p-5 rounded-xl border border-white/10 group-hover:border-white/20 transition-all text-center">
                      <div className={`w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 rounded-lg bg-gradient-to-r ${feature.gradient} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <feature.icon className="h-5 w-5 md:h-6 md:w-6 text-white" />
                      </div>
                      <h3 className="text-sm md:text-base font-bold text-white mb-1">{feature.title}</h3>
                      <p className="text-[10px] md:text-xs text-gray-500">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* CTA Section */}
            <section className={`text-center transition-all duration-1000 delay-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="relative max-w-3xl mx-auto">
                {/* Glow Effects */}
                <div className="absolute -inset-4 bg-gradient-to-r from-orange-500/20 via-branding-red/20 to-cyan-500/20 rounded-3xl blur-2xl"></div>
                
                <div className="relative bg-black/60 backdrop-blur-xl rounded-2xl border border-white/10 p-6 md:p-8 overflow-hidden">
                  {/* Gradient Lines */}
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-branding-red to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
                  
                  <div className="relative z-10">
                    <div className="inline-flex items-center justify-center mb-4">
                      <div className="relative">
                        <div className="absolute inset-0 bg-branding-red blur-lg opacity-50 animate-pulse"></div>
                        <Award className="relative h-8 w-8 md:h-10 md:w-10 text-branding-red" />
                      </div>
                    </div>
                    
                    <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-3">
                      <span className="text-white">Ready to Get</span>{" "}
                      <span className="text-gradient-red">Started?</span>
                    </h2>
                    
                    <p className="text-gray-400 text-xs md:text-sm mb-6 max-w-md mx-auto">
                      Choose from our trusted partners and get your bot online in minutes
                    </p>
                    
                    <div className="flex flex-col sm:flex-row justify-center gap-3 mb-6">
                      <a href="https://orihost.com" target="_blank" rel="noopener noreferrer">
                        <Button className="w-full sm:w-auto bg-gradient-to-r from-orange-500 to-amber-500 hover:opacity-90 text-white px-6 py-2.5 font-bold rounded-xl shadow-lg shadow-orange-500/25">
                          <Rocket className="mr-2 h-4 w-4" />
                          Try Orihost
                          <ArrowRight className="ml-2 h-3.5 w-3.5" />
                        </Button>
                      </a>
                      <a href="https://optiklink.com" target="_blank" rel="noopener noreferrer">
                        <Button className="w-full sm:w-auto bg-gradient-to-r from-cyan-500 to-blue-500 hover:opacity-90 text-white px-6 py-2.5 font-bold rounded-xl shadow-lg shadow-cyan-500/25">
                          <Rocket className="mr-2 h-4 w-4" />
                          Try OptikLink
                          <ArrowRight className="ml-2 h-3.5 w-3.5" />
                        </Button>
                      </a>
                    </div>
                    
                    <div className="flex flex-wrap items-center justify-center gap-4 text-[10px] md:text-xs text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="h-3 w-3 text-yellow-500" />
                        <span>No Credit Card</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Zap className="h-3 w-3 text-green-500" />
                        <span>Instant Setup</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Heart className="h-3 w-3 text-branding-red" />
                        <span>Free Forever</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
        
        <Footer />
      </div>
    </>
  );
};

export default Partnership;
