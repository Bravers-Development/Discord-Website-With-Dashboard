import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import {
  AlertTriangle,
  Check,
  Crown,
  Shield,
  Sparkles,
  User as UserIcon,
  Server,
  ExternalLink,
  Loader2,
  ArrowRight,
  Gift,
  Zap,
  Lock,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

type PlanId = 'free' | 'guild' | 'user';
type Billing = '1m' | '3m' | '1y';

const PRICING: Record<Exclude<PlanId, 'free'>, Record<Billing, { price: string; per: string; save?: string }>> = {
  guild: {
    '1m': { price: '$2', per: '/ month' },
    '3m': { price: '$4.99', per: '/ 3 months', save: 'Save 17%' },
    '1y': { price: '$18', per: '/ year', save: 'Save 25%' },
  },
  user: {
    '1m': { price: '$5', per: '/ month' },
    '3m': { price: '$10', per: '/ 3 months', save: 'Save 33%' },
    '1y': { price: '$35', per: '/ year', save: 'Save 42%' },
  },
};

const BILLING_LABEL: Record<Billing, string> = {
  '1m': '1 Month',
  '3m': '3 Months',
  '1y': '1 Year',
};

const Premium = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [billing, setBilling] = useState<Billing>('1m');
  const [open, setOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Exclude<PlanId, 'free'> | null>(null);
  const [targetId, setTargetId] = useState('');
  const [useOwnId, setUseOwnId] = useState<'self' | 'other'>('self');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const openPurchase = (plan: Exclude<PlanId, 'free'>) => {
    if (!isAuthenticated) {
      toast({ title: 'Login required', description: 'Please login with Discord to continue.' });
      navigate('/login');
      return;
    }
    setSelectedPlan(plan);
    setTargetId('');
    setUseOwnId('self');
    setDone(false);
    setOpen(true);
  };

  const submit = async () => {
    if (!selectedPlan) return;

    const idValue =
      selectedPlan === 'user' && useOwnId === 'self' ? user?.id ?? '' : targetId.trim();

    if (!idValue || !/^\d{16,21}$/.test(idValue)) {
      toast({
        title: 'Invalid ID',
        description: 'Please enter a valid Discord ID (16–21 digits).',
        variant: 'destructive',
      });
      return;
    }

    setSubmitting(true);
    const pricing = PRICING[selectedPlan][billing];
    try {
      const subject = `Bravers ${selectedPlan === 'guild' ? 'Guild' : 'User'} Premium Request`;
      const body = [
        `Plan: ${selectedPlan === 'guild' ? 'Guild Premium' : 'User Premium'}`,
        `Duration: ${BILLING_LABEL[billing]}`,
        `Price: ${pricing.price}`,
        `${selectedPlan === 'guild' ? 'Guild' : 'Target user'} ID: ${idValue}`,
        `Buyer: ${user?.globalName || user?.username || 'Unknown'} (${user?.id || 'unknown'})`,
      ].join('\n');
      window.location.href = `mailto:contact@braversbot.xyz?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setDone(true);
    } catch (e) {
      toast({
        title: 'Submission failed',
        description: 'Please try again or join the support server.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const plans = useMemo(
    () => [
      {
        id: 'free' as const,
        name: 'Free',
        tagline: 'Bravers is and will always be free',
        price: '$0',
        per: 'forever',
        accent: 'from-white/10 to-white/5',
        ring: 'border-white/10',
        icon: Gift,
        features: [
          'Full Antinuke (toggle all-at-once)',
          '5 whitelisted users, 2 events per user',
          'Up to 2 extra owners',
          '5 concurrent giveaways',
          'All 7 Automod shields',
          '12+ mini-games & utilities',
          'Custom welcomer & autorole',
        ],
        cta: (
          <a
            href="https://discord.com/oauth2/authorize?client_id=1196511938323173479&permissions=8&response_type=code&redirect_uri=https%3A%2F%2Fdiscord.gg%2FGcPyHcG6xE&scope=guilds+bot+applications.commands"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button className="w-full rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15">
              <Zap className="mr-2 h-4 w-4" /> Invite Bot
            </Button>
          </a>
        ),
      },
      {
        id: 'guild' as const,
        name: 'Guild Premium',
        tagline: 'Unlock premium for an entire server',
        accent: 'from-branding-purple/20 to-branding-purple/5',
        ring: 'border-branding-purple/40',
        icon: Server,
        highlight: true,
        features: [
          'Everyone in the server uses premium commands',
          'Granular per-event Antinuke toggles',
          '40 whitelisted users · unlimited events',
          'Up to 5 extra owners',
          '10 concurrent giveaways',
          'Self-healing webhook audit logs',
          'Priority DM security alerts',
        ],
      },
      {
        id: 'user' as const,
        name: 'User Premium',
        tagline: 'Premium that travels with you',
        accent: 'from-branding-red/20 to-branding-red/5',
        ring: 'border-branding-red/40',
        icon: Crown,
        features: [
          'Use premium commands in any server',
          'Personal premium-locked features',
          'Exclusive Bravers Premium logo',
          'Only YOU access premium on shared servers',
          'Portable across unlimited guilds',
          'Priority support queue',
          'Early access to new features',
        ],
      },
    ],
    []
  );

  return (
    <div className="min-h-screen flex flex-col bg-branding-dark">
      <Helmet>
        <title>Premium Plans | Bravers Discord Bot</title>
        <meta
          name="description"
          content="Bravers is free forever. Unlock more power with Guild Premium ($2/mo) or User Premium ($5/mo). Granular Antinuke control, unlimited whitelists, and more."
        />
        <link rel="canonical" href="https://braversbot.vercel.app/premium" />
        <meta property="og:title" content="Bravers Premium , Guild & User Plans" />
        <meta property="og:description" content="Upgrade to Bravers Premium. Guild or User tier, monthly to yearly billing." />
      </Helmet>
      <Navbar />

      <main className="pt-24 flex-1">
        <div className="container mx-auto px-4 pb-16">
          {/* Scam warning */}
          <div className="max-w-5xl mx-auto mb-8">
            <div className="flex items-start gap-3 rounded-2xl border border-branding-red/40 bg-gradient-to-r from-branding-red/15 to-branding-purple/10 p-4 backdrop-blur-md">
              <AlertTriangle className="h-5 w-5 text-branding-red shrink-0 mt-0.5" />
              <p className="text-sm text-white/85 leading-relaxed">
                <span className="font-semibold text-white">Stay safe:</span> Never trust anyone who DMs
                you claiming "give me permission and I'll grant you premium." Premium is delivered only
                through this page and our official support server. We are not responsible for damages
                caused by permissions you grant to untrusted users.
              </p>
            </div>
          </div>

          {/* Hero */}
          <div className="text-center max-w-3xl mx-auto mb-10">
            <Badge className="mb-4 bg-gradient-to-r from-branding-red to-branding-purple text-white border-0 rounded-full px-3 py-1">
              <Sparkles className="h-3 w-3 mr-1.5" /> Bravers Premium
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-gradient mb-4">
              Free forever. Premium when you need more.
            </h1>
            <p className="text-white/70 leading-relaxed">
              Bravers gives every server enterprise-grade Antinuke, Automod, giveaways, welcomer and
              12+ mini-games , completely free. Upgrade only when your community outgrows the free
              limits and you want unlimited whitelists, granular controls and priority support.
            </p>
          </div>

          <section
            aria-label="Bravers Premium branding"
            className="max-w-5xl mx-auto mb-10 rounded-3xl border border-branding-purple/30 bg-gradient-to-r from-branding-red/10 via-white/[0.03] to-branding-purple/15 p-5 sm:p-7"
          >
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-3 sm:gap-5">
                <div className="text-center">
                  <img
                    src="/bravers-logo-circle.png"
                    alt="Bravers red logo"
                    className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl border border-white/10 bg-branding-dark/60 p-1 object-contain shadow-lg"
                  />
                  <span className="mt-2 block text-[10px] font-semibold tracking-widest text-white/60">BRAVERS</span>
                </div>
                <span aria-hidden="true" className="text-2xl font-light text-white/40">X</span>
                <div className="text-center">
                  <img
                    src="/Bravers-uploads/Bravers%20Premium.png"
                    alt="Bravers Premium logo"
                    className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl border border-branding-purple/40 bg-branding-dark/60 p-1 object-contain shadow-lg shadow-branding-purple/20"
                  />
                  <span className="mt-2 block text-[10px] font-semibold tracking-widest text-white/60">PREMIUM</span>
                </div>
              </div>
              <div className="text-center md:text-left md:flex-1 md:px-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-branding-red">
                  Bravers X Bravers Premium
                </p>
                <h2 className="mt-1 text-xl sm:text-2xl font-bold text-white">Upgrade today to Premium</h2>
                <p className="mt-2 text-sm text-white/65">
                  Get the exclusive Bravers Premium logo with User Premium.
                </p>
              </div>
              <a href="#plans" className="shrink-0">
                <Button className="rounded-xl bg-gradient-to-r from-branding-red to-branding-purple text-white hover:opacity-90">
                  Upgrade today <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
            </div>
          </section>

          {/* Billing toggle */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1 backdrop-blur-md">
              {(['1m', '3m', '1y'] as Billing[]).map((b) => (
                <button
                  key={b}
                  onClick={() => setBilling(b)}
                  className={`relative px-4 py-1.5 text-xs font-medium rounded-full transition-all ${
                    billing === b
                      ? 'bg-gradient-to-r from-branding-red to-branding-purple text-white shadow-md'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  {BILLING_LABEL[b]}
                  {b === '1y' && billing !== b && (
                    <span className="ml-1.5 text-[10px] text-branding-red">−25%</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Plans */}
          <div id="plans" className="grid md:grid-cols-3 gap-5 max-w-6xl mx-auto">
            {plans.map((p) => {
              const Icon = p.icon;
              const isPaid = p.id !== 'free';
              const pricing = isPaid ? PRICING[p.id][billing] : null;
              return (
                <Card
                  key={p.id}
                  className={`relative overflow-hidden border ${p.ring} bg-gradient-to-b ${p.accent} backdrop-blur-md transition-all hover:-translate-y-1 ${
                    p.highlight ? 'md:scale-[1.03] shadow-[0_0_60px_-15px_rgba(168,85,247,0.4)]' : ''
                  }`}
                >
                  {p.highlight && (
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-gradient-to-r from-branding-red to-branding-purple text-white border-0 text-[10px] rounded-full">
                        MOST POPULAR
                      </Badge>
                    </div>
                  )}
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-1">
                      <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <h3 className="text-lg font-bold text-white">{p.name}</h3>
                    </div>
                    <p className="text-xs text-white/60 mb-5">{p.tagline}</p>

                    <div className="mb-5">
                      {isPaid && pricing ? (
                        <>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-4xl font-bold text-gradient">{pricing.price}</span>
                            <span className="text-xs text-white/55">{pricing.per}</span>
                          </div>
                          {pricing.save && (
                            <span className="inline-block mt-1.5 text-[10px] font-semibold text-branding-red bg-branding-red/10 px-2 py-0.5 rounded-full border border-branding-red/30">
                              {pricing.save}
                            </span>
                          )}
                        </>
                      ) : (
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-4xl font-bold text-gradient">$0</span>
                          <span className="text-xs text-white/55">/ forever</span>
                        </div>
                      )}
                    </div>

                    <ul className="space-y-2.5 mb-6 flex-1">
                      {p.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-white/80">
                          <Check className="h-4 w-4 text-branding-red shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>

                    {isPaid ? (
                      <Button
                        onClick={() => openPurchase(p.id)}
                        className={`w-full rounded-xl text-white border-0 ${
                          p.id === 'guild'
                            ? 'bg-gradient-to-r from-branding-purple to-branding-purple/70 hover:opacity-90'
                            : 'bg-gradient-to-r from-branding-red to-branding-purple hover:opacity-90'
                        } shadow-lg shadow-branding-purple/20`}
                      >
                        {!isAuthenticated && <Lock className="mr-2 h-4 w-4" />}
                        Get {p.name} <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    ) : (
                      p.cta
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Why premium */}
          <div className="max-w-5xl mx-auto mt-16 grid md:grid-cols-3 gap-4">
            {[
              { icon: Shield, title: 'Granular Antinuke', desc: 'Toggle any of 15 protection events individually instead of all-or-nothing.' },
              { icon: Sparkles, title: 'Higher limits', desc: '40 whitelists, 5 extra owners, 10 giveaways, unlimited whitelisted events.' },
              { icon: Zap, title: 'Self-healing logs', desc: 'Webhook audit trails that auto-restore if deleted , zero log gaps.' },
            ].map((b, i) => {
              const Icon = b.icon;
              return (
                <div key={i} className="glass-card p-5 rounded-2xl border border-white/10">
                  <Icon className="h-5 w-5 text-branding-red mb-2" />
                  <h4 className="text-white font-semibold mb-1">{b.title}</h4>
                  <p className="text-xs text-white/65 leading-relaxed">{b.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Footer note */}
          <div className="max-w-3xl mx-auto mt-10 text-center text-xs text-white/55">
            Read our{' '}
            <Link to="/policy" className="text-branding-purple hover:underline">
              Premium Policy
            </Link>{' '}
            before purchasing. All sales are final , no refunds, no guild transfers.
          </div>
        </div>
      </main>

      <Footer />

      {/* Purchase modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-branding-dark border border-white/10 text-white max-w-md">
          {!done ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {selectedPlan === 'guild' ? (
                    <Server className="h-5 w-5 text-branding-purple" />
                  ) : (
                    <Crown className="h-5 w-5 text-branding-red" />
                  )}
                  {selectedPlan === 'guild' ? 'Guild Premium' : 'User Premium'} · {BILLING_LABEL[billing]}
                </DialogTitle>
                <DialogDescription className="text-white/65">
                  {selectedPlan && (
                    <>Total: <span className="text-white font-semibold">{PRICING[selectedPlan][billing].price}</span></>
                  )}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2">
                {selectedPlan === 'guild' ? (
                  <div className="space-y-2">
                    <Label htmlFor="gid" className="text-white/85">Discord Guild ID</Label>
                    <Input
                      id="gid"
                      placeholder="e.g. 1196511938323173479"
                      value={targetId}
                      onChange={(e) => setTargetId(e.target.value.replace(/\D/g, ''))}
                      className="bg-white/5 border-white/10 text-white"
                      inputMode="numeric"
                    />
                    <p className="text-[11px] text-white/50">
                      Enable Developer Mode in Discord, right-click your server icon → Copy Server ID.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <RadioGroup value={useOwnId} onValueChange={(v) => setUseOwnId(v as 'self' | 'other')}>
                      <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-3">
                        <RadioGroupItem value="self" id="self" />
                        <Label htmlFor="self" className="flex-1 cursor-pointer text-sm">
                          Apply to my account
                          <div className="text-[11px] text-white/55 font-normal mt-0.5">
                            {user?.globalName || user?.username} · {user?.id}
                          </div>
                        </Label>
                      </div>
                      <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-3">
                        <RadioGroupItem value="other" id="other" />
                        <Label htmlFor="other" className="flex-1 cursor-pointer text-sm">
                          Gift to another user
                        </Label>
                      </div>
                    </RadioGroup>
                    {useOwnId === 'other' && (
                      <div className="space-y-2">
                        <Label htmlFor="uid" className="text-white/85">Recipient Discord User ID</Label>
                        <Input
                          id="uid"
                          placeholder="e.g. 123456789012345678"
                          value={targetId}
                          onChange={(e) => setTargetId(e.target.value.replace(/\D/g, ''))}
                          className="bg-white/5 border-white/10 text-white"
                          inputMode="numeric"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)} className="border-white/15 bg-transparent text-white hover:bg-white/5">
                  Cancel
                </Button>
                <Button
                  onClick={submit}
                  disabled={submitting}
                  className="bg-gradient-to-r from-branding-red to-branding-purple text-white border-0"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Continue <ArrowRight className="ml-1.5 h-4 w-4" /></>}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Check className="h-5 w-5 text-branding-red" /> Request received
                </DialogTitle>
                <DialogDescription className="text-white/70">
                  The final step is to open a ticket in our support server so our team can verify your
                  payment and activate premium.
                </DialogDescription>
              </DialogHeader>
              <div className="rounded-xl border border-branding-purple/30 bg-branding-purple/10 p-4 text-sm text-white/85 leading-relaxed">
                1. Join the support server.<br />
                2. Open a <span className="font-semibold">premium ticket</span>.<br />
                3. Mention your <span className="font-semibold">{selectedPlan === 'guild' ? 'Guild ID' : 'User ID'}</span> and plan ({BILLING_LABEL[billing]}).<br />
                4. Complete payment with staff. Premium activates instantly.
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)} className="border-white/15 bg-transparent text-white hover:bg-white/5">
                  Close
                </Button>
                <Link to="/support">
                  <Button className="bg-gradient-to-r from-branding-red to-branding-purple text-white border-0">
                    Open Support Server <ExternalLink className="ml-1.5 h-4 w-4" />
                  </Button>
                </Link>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Premium;
