import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Heart, 
  Star, 
  Shield, 
  Zap, 
  Users, 
  Crown, 
  MessageCircle, 
  Copy,
  ExternalLink,
  ArrowRight,
  Gift,
  Sparkles
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Donate = () => {
  const { toast } = useToast();

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `${label} address copied to clipboard`,
    });
  };

  const cryptoWallets = [
    {
      name: "Litecoin (LTC)",
      address: "LMjnB1YKwrGfc6cAeJ6vdnxUMGtJQYZJ1K",
      icon: "₿",
      color: "from-yellow-500 to-orange-500"
    },
    {
      name: "Ethereum (ERC20)",
      address: "0x1021d9f0841975b95000c143f2ebd5d4b88b5c4d",
      icon: "Ξ",
      color: "from-blue-500 to-purple-500"
    },
    {
      name: "Bitcoin (BTC)",
      address: "1377UtKR6eEzdVSxiPdCgxNSmUFcWdk1KB",
      icon: "₿",
      color: "from-orange-500 to-yellow-500"
    },
    {
      name: "USDT",
      address: "TDEdhB1RAHTXs7V8gTsW9BZMyDHEZDSU7W",
      icon: "$",
      color: "from-green-500 to-emerald-500"
    }
  ];

  const donatorPerks = [
    {
      icon: Crown,
      title: "Special Donator Role",
      description: "Exclusive role on our Discord server with special permissions"
    },
    {
      icon: Zap,
      title: "High-Priority Support",
      description: "Jump the queue for bug fixes & feature requests"
    },
    {
      icon: Star,
      title: "Early Access",
      description: "Test bleeding-edge features before public release"
    },
    {
      icon: Users,
      title: "Testing Team",
      description: "Join our exclusive testing team and influence the bot's future"
    }
  ];

  return (
    <div className="min-h-screen flex flex-col circuit-bg relative overflow-hidden">
      <Helmet>
        <title>Donate | Support Bravers Discord Bot Development</title>
        <meta name="description" content="Support Bravers Bot development with donations. All features are 100% free forever. Your contributions help cover server costs and fuel innovation." />
        <link rel="canonical" href="https://braversbot.vercel.app/donate" />
        <meta property="og:title" content="Donate | Support Bravers Discord Bot" />
        <meta property="og:description" content="Help keep Bravers Bot free and powerful. Donate via PayPal or crypto." />
        <meta property="og:url" content="https://braversbot.vercel.app/donate" />
      </Helmet>
      <div className="absolute inset-0 bg-gradient-to-br from-branding-purple/10 via-transparent to-branding-red/10"></div>
      
      {/* Header */}
      <header className="relative z-10 p-4 border-b border-branding-purple/20">
        <div className="container mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-branding-purple to-branding-red p-[2px]">
              <div className="w-full h-full rounded-xl bg-branding-darker flex items-center justify-center overflow-hidden">
                <img src="/bravers-logo-circle.png" alt="Bravers" className="w-7 h-7 object-contain" />
              </div>
            </div>
            <span className="text-lg font-bold text-gradient-purple">Support Bravers</span>
          </Link>
          
          <Button variant="outline" asChild className="border-branding-purple/30 text-white hover:bg-branding-purple/10 text-sm py-1.5 px-3 h-auto">
            <Link to="/">← Back</Link>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-8 md:py-12">
        <div className="container mx-auto max-w-6xl">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="inline-block mb-6 relative">
              <div className="absolute inset-0 bg-branding-red/20 rounded-full blur-xl animate-pulse"></div>
              <div className="relative w-24 h-24 rounded-full bg-gradient-to-r from-branding-purple to-branding-red p-[2px]">
                <div className="w-full h-full rounded-full bg-branding-darker flex items-center justify-center overflow-hidden">
                  <img src="/bravers-logo-circle.png" alt="Bravers Bot" className="w-16 h-16 object-contain" />
                </div>
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-branding-purple via-white to-branding-red">
                Support Bravers Bot Development!
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-4xl mx-auto leading-relaxed">
              Keep our bot free, powerful, and evolving for everyone.
            </p>
            
            <div className="flex flex-wrap justify-center items-center gap-4 mb-8">
              <Badge variant="outline" className="border-green-500/50 text-green-400 bg-green-500/10 px-4 py-2">
                <Shield className="h-4 w-4 mr-2" />
                100% Free Forever
              </Badge>
              <Badge variant="outline" className="border-branding-purple/50 text-branding-purple bg-branding-purple/10 px-4 py-2">
                <Sparkles className="h-4 w-4 mr-2" />
                No Premium Locks
              </Badge>
              <Badge variant="outline" className="border-branding-red/50 text-branding-red bg-branding-red/10 px-4 py-2">
                <Users className="h-4 w-4 mr-2" />
                Community Powered
              </Badge>
            </div>

            <p className="text-lg text-gray-400 max-w-3xl mx-auto">
              Hey Bravers Users! 👋 All features of Bravers Bot are 100% free forever,no paywalls, no premium locks. 
              But your donations fuel our motivation to innovate faster and dream bigger! Every contribution helps us 
              cover server costs, development tools, and late-night coding sessions 🚀.
            </p>
          </div>

          {/* Donator Perks */}
          <Card className="glass-card border-branding-purple/20 mb-12">
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gradient-purple mb-4">🌟 Donator Perks</h2>
                <p className="text-gray-400 text-lg">As a token of gratitude, donators unlock exclusive rewards:</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {donatorPerks.map((perk, index) => (
                  <div key={index} className="glass-card p-6 border border-branding-purple/30 rounded-xl hover:border-branding-purple/60 transition-all group">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-branding-purple/30 to-branding-purple/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <perk.icon className="h-6 w-6 text-branding-purple" />
                    </div>
                    <h3 className="text-branding-purple font-semibold mb-2">{perk.title}</h3>
                    <p className="text-sm text-gray-400">{perk.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Donation Methods */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* PayPal */}
            <Card className="glass-card border-branding-red/20">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-branding-red/30 to-branding-red/10 flex items-center justify-center mr-4">
                    <Gift className="h-6 w-6 text-branding-red" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">PayPal</h3>
                    <p className="text-gray-400">Quick and secure payment</p>
                  </div>
                </div>
                
                <div className="bg-branding-darker/50 p-6 rounded-lg border border-branding-red/30">
                  <p className="text-gray-300 mb-4">
                    ℹ️ For PayPal donations, please mention <span className="text-branding-red font-semibold">@Unknown</span> in our Discord server for payment details.
                  </p>
                  
                  <Button asChild className="w-full bg-gradient-to-r from-branding-red to-branding-purple text-white hover:opacity-90">
                    <Link to="/support">
                      <MessageCircle className="mr-2 h-5 w-5" />
                      Contact @Unknown
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Other Methods */}
            <Card className="glass-card border-branding-purple/20">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-branding-purple/30 to-branding-purple/10 flex items-center justify-center mr-4">
                    <ExternalLink className="h-6 w-6 text-branding-purple" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">Other Methods</h3>
                    <p className="text-gray-400">Alternative payment options</p>
                  </div>
                </div>
                
                <div className="bg-branding-darker/50 p-6 rounded-lg border border-branding-purple/30">
                  <p className="text-gray-300 mb-4">
                    Want to donate via bank transfer, gift cards, or other crypto? 
                    Mention <span className="text-branding-purple font-semibold">@Unknown</span> in our Discord server!
                  </p>
                  
                  <ul className="text-sm text-gray-400 mb-4 space-y-2">
                    <li>• Bank transfers</li>
                    <li>• Gift cards (Steam, Amazon, etc.)</li>
                    <li>• Other cryptocurrencies</li>
                    <li>• Custom payment methods</li>
                  </ul>
                  
                  <Button asChild variant="outline" className="w-full border-branding-purple/30 text-white hover:bg-branding-purple/10">
                    <Link to="/support">
                      <MessageCircle className="mr-2 h-5 w-5" />
                      Discuss Options
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Crypto Wallets */}
          <Card className="glass-card border-branding-purple/20 mb-12">
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gradient-purple mb-4">💰 Crypto Wallets</h2>
                <p className="text-gray-400 text-lg">Send directly to our cryptocurrency addresses:</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cryptoWallets.map((wallet, index) => (
                  <div key={index} className="bg-branding-darker/50 p-6 rounded-lg border border-branding-purple/30 hover:border-branding-purple/60 transition-all">
                    <div className="flex items-center mb-4">
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-r ${wallet.color} flex items-center justify-center mr-3`}>
                        <span className="text-white font-bold">{wallet.icon}</span>
                      </div>
                      <h3 className="text-white font-semibold text-lg">{wallet.name}</h3>
                    </div>
                    
                    <div className="bg-branding-darker rounded-lg p-4 mb-4">
                      <code className="text-sm text-gray-300 break-all">{wallet.address}</code>
                    </div>
                    
                    <Button 
                      onClick={() => copyToClipboard(wallet.address, wallet.name)}
                      variant="outline" 
                      className="w-full border-branding-purple/30 text-white hover:bg-branding-purple/10"
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Copy Address
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Thank You Section */}
          <Card className="glass-card border-branding-red/20">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-branding-red to-branding-purple p-[2px] mx-auto mb-6">
                <div className="w-full h-full rounded-full bg-branding-darker flex items-center justify-center overflow-hidden">
                  <img src="/bravers-logo-circle.png" alt="Bravers" className="w-12 h-12 object-contain" />
                </div>
              </div>
              
              <h2 className="text-3xl font-bold mb-4">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-branding-red via-white to-branding-purple">
                  ❤️ Thank You for Believing in Us!
                </span>
              </h2>
              
              <p className="text-gray-300 text-lg mb-6 max-w-2xl mx-auto">
                Your support turns ideas into reality. Together, we'll make Bravers Bot unstoppable.
              </p>
              
              <p className="text-gray-400 mb-8">
                P.S. Questions? Reach out to <span className="text-branding-purple font-semibold">@Unknown</span> anytime!
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button asChild className="bg-gradient-to-r from-branding-purple to-branding-red text-white hover:opacity-90">
                  <Link to="/support">
                    <MessageCircle className="mr-2 h-5 w-5" />
                    Join Discord Server
                  </Link>
                </Button>
                
                <Button asChild variant="outline" className="border-branding-purple/30 text-white hover:bg-branding-purple/10">
                  <Link to="/">
                    <ArrowRight className="mr-2 h-5 w-5" />
                    Back to Home
                  </Link>
                </Button>
              </div>
              
              <div className="mt-8 pt-6 border-t border-branding-purple/20">
                <p className="text-sm text-gray-400">
                  <span className="text-branding-purple font-semibold">Bravers Development Team</span> • 
                  Free today. Free forever. Powered by you.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Donate;
