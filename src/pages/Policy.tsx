
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { FileText, Lock, Shield, Key, BookOpen, AlertCircle, FileCheck, Crown, Scale } from 'lucide-react';

const Policy = () => {
  const [activeTab, setActiveTab] = useState('privacy');

  return (
    <div className="min-h-screen flex flex-col bg-branding-darker text-white">
      <Helmet>
        <title>Privacy Policy & Terms of Service | Bravers Discord Bot</title>
        <meta name="description" content="Read Bravers Bot's Privacy Policy and Terms of Service. Learn how we protect your data and the rules for using our Discord bot." />
        <link rel="canonical" href="https://braversbot.vercel.app/policy" />
        <meta property="og:title" content="Privacy Policy & Terms | Bravers Discord Bot" />
        <meta property="og:description" content="Privacy Policy and Terms of Service for Bravers Discord Bot." />
        <meta property="og:url" content="https://braversbot.vercel.app/policy" />
      </Helmet>
      <Navbar />
      <main className="relative flex-1 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 futuristic-grid opacity-30" />
        <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-branding-purple/15 blur-3xl" />
        <div className="container relative z-10 mx-auto max-w-5xl px-4 pb-20 pt-28 sm:pt-36">
          <header className="mx-auto mb-12 max-w-3xl text-center">
            <div className="mx-auto flex w-fit items-center gap-2 rounded-full border border-branding-purple/25 bg-branding-purple/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-branding-purple">
              <Lock className="h-3.5 w-3.5" />
              Bravers Trust Center
            </div>
            <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
              Policies <span className="text-gradient-red">&amp; protections</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-gray-400 sm:text-lg">
              Clear information about your privacy, using Bravers, and our Premium service.
            </p>
          </header>

          <div className="mx-auto max-w-4xl">
            <Tabs defaultValue="privacy" onValueChange={setActiveTab} className="w-full">
              <div className="mb-7">
                <TabsList className="grid h-auto w-full grid-cols-3 gap-1 rounded-2xl border border-white/10 bg-white/[0.035] p-1.5 backdrop-blur-xl">
                  <TabsTrigger
                    value="privacy"
                    className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 py-3 text-xs transition sm:text-sm ${activeTab === 'privacy' ? 'bg-branding-purple/20 text-white shadow-sm' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <Shield className="h-4 w-4 shrink-0" />
                    <span>Privacy Policy</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="terms"
                    className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 py-3 text-xs transition sm:text-sm ${activeTab === 'terms' ? 'bg-branding-red/20 text-white shadow-sm' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <Scale className="h-4 w-4 shrink-0" />
                    <span>Terms of Service</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="premium"
                    className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 py-3 text-xs transition sm:text-sm ${activeTab === 'premium' ? 'bg-branding-purple/20 text-white shadow-sm' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <Crown className="h-4 w-4 shrink-0" />
                    <span>Premium Policy</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="privacy" className="animate-fade-in">
                <Card className="overflow-hidden rounded-2xl border border-branding-purple/20 bg-branding-dark/75 shadow-2xl shadow-branding-purple/5 backdrop-blur-xl">
                  <CardContent className="p-0">
                    <div className="relative overflow-hidden border-b border-branding-purple/15 bg-gradient-to-br from-branding-purple/15 via-branding-dark/70 to-branding-red/10 p-6 sm:p-8">
                      <div className="absolute right-5 top-5 hidden h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03] sm:flex">
                        <Shield className="h-9 w-9 text-branding-purple/70" />
                      </div>
                      <div className="relative flex items-center gap-3">
                        <div className="rounded-xl border border-branding-purple/25 bg-branding-purple/10 p-3">
                          <Lock className="h-5 w-5 text-branding-purple" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-branding-purple">Your data, explained</p>
                          <h2 className="mt-1 text-2xl font-bold text-white">Privacy Policy</h2>
                        </div>
                      </div>
                      <p className="relative mt-4 text-sm text-gray-400">Last updated: May 12, 2026</p>
                    </div>
                    
                    <div className="space-y-4 p-4 sm:p-7">
                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">1. Introduction</h3>
                        <p className="text-white/80 leading-relaxed">
                          We are committed to protecting and respecting your privacy. This Privacy Policy explains the basis on which personal information we collect from you will be processed by us or on our behalf. Where we decide the purpose or means for which personal data you supply through these Services is processed, we are the "controller". Where you decide the purpose or means for which personal data you supply through these Services is processed, you are the "controller". We will comply with proper and applicable data protection laws, including the General Data Protection Regulation 2016/679.
                        </p>
                        <p className="text-white/80 leading-relaxed">
                          We encourage you to read this Privacy Policy carefully as it contains important information about the following:
                        </p>
                        <ul className="list-disc pl-5 text-white/80 space-y-1">
                          <li>What information we may collect about you;</li>
                          <li>How we will use the information we collect about you;</li>
                          <li>Whether we will disclose your details to anyone else;</li>
                          <li>Your choices and rights regarding the personal information you have provided to us.</li>
                        </ul>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">2. Third-Party Services</h3>
                        <p className="text-white/80 leading-relaxed">
                          The Services may contain links to services owned and operated by third parties. We may also use some third-parties software or products to provide you with the Service properly. If we do so and provide third-parties of any personal data you can be sure the transfer is legal and secured.
                        </p>
                        <p className="text-white/80 leading-relaxed">
                          These third-party services may have their own privacy policies and we recommend that you review them. They will govern the use of personal information that you submit or which is collected by cookies and other tracking technologies whilst using these services. We do not accept any responsibility or liability for the privacy practices of such third party services and your use of these is at your own risk.
                        </p>
                        <p className="text-white/80 leading-relaxed">
                          We may make changes to this Privacy Policy in the future. You should check this page from time to time to ensure you are aware of any changes. Where appropriate we may notify you of such changes.
                        </p>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">3. Information We Collect</h3>
                        <p className="text-white/80 leading-relaxed">
                          We collect and process the following information which may include your personal data:
                        </p>
                        <ul className="list-disc pl-5 text-white/80">
                          <li>Your Discord ID</li>
                          <li>Discord Username</li>
                          <li>Your Discord avatar and dashboard login time</li>
                          <li>Discord Server ID & Name</li>
                          <li>Discord Channel ID & Name</li>
                          <li>Your user preferences</li>
                          <li>All the data you supply to us and information provided by you when using the Service</li>
                        </ul>
                        <p className="text-white/80 leading-relaxed">
                          We do not access or store emails or phone numbers for our Discord bot users.
                        </p>
                        <p className="text-white/80 leading-relaxed">
                          When you sign in to the Bravers dashboard, your Discord username, user ID, avatar, and login time (shown in GMT+6) are sent to our private login log for security and operational monitoring.
                        </p>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">4. Processing Personal Data</h3>
                        <p className="text-white/80 leading-relaxed">
                          We only store and process your personal data when you have voluntarily supplied us with it such as installing Bravers on your server or by interacting with it. Your personal data will only be disclosed or otherwise transmitted if this is necessary to implement the contract, render our Services or you have given your prior consent.
                        </p>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">5. Purpose of Processing</h3>
                        <p className="text-white/80 leading-relaxed">
                          We will use information about you for delivering our Services to you under the terms of use agreed between us. The processing of information in this way is necessary for us to provide you the Service properly and to ensure the features function properly so that you have the best Service possible.
                        </p>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">6. Log Files</h3>
                        <p className="text-white/80 leading-relaxed">
                          During every interaction with the Service, user data is store in protocol files, the so-called log files. The datasets stored here may contain such data as date and time of the interaction, ID and username of the interacting user, the command used, ID and name of the Discord Server in which the interaction took place as well as the ID and name of the Discord Channel the interaction took place in.
                        </p>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">7. Data Sharing</h3>
                        <p className="text-white/80 leading-relaxed">
                          We do NOT sell your personal data and we don't provide it to anyone outside our organisation for any other purpose than the Service you subscribed for.
                        </p>
                        <p className="text-white/80 leading-relaxed">
                          Dashboard login logs are sent to a private Discord webhook controlled by Bravers and are used for security and operational monitoring.
                        </p>
                        <p className="text-white/80 leading-relaxed">
                          <span className="font-semibold text-white">Personnel, suppliers or subcontractors:</span> We keep your information confidential, but may disclose it to our personnel, suppliers or subcontractors insofar as it is reasonably necessary for the purposes set out in this Privacy Policy. However, this is on the basis that they do not make independent use of the information, and have agreed to safeguard it.
                        </p>
                        <p className="text-white/80 leading-relaxed">
                          <span className="font-semibold text-white">Required by law:</span> In addition, we may disclose your information to the extent that we are required to do so by law (which may include to government bodies and law enforcement agencies); in connection with any legal proceedings or prospective legal proceedings; and in order to establish, exercise or defend our legal rights.
                        </p>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">8. Your Rights</h3>
                        <p className="text-white/80 leading-relaxed">
                          You have the following rights over the way your personal data are processed:
                        </p>
                        <ul className="space-y-3 pl-5">
                          <li className="flex gap-2">
                            <div className="mt-1">
                              <Key className="h-4 w-4 text-branding-purple" />
                            </div>
                            <div>
                              <span className="font-semibold text-white">Right to be informed:</span>
                              <p className="text-white/80">You have the right to be informed about how your personal data is being used.</p>
                            </div>
                          </li>
                          <li className="flex gap-2">
                            <div className="mt-1">
                              <Key className="h-4 w-4 text-branding-purple" />
                            </div>
                            <div>
                              <span className="font-semibold text-white">Right of access:</span>
                              <p className="text-white/80">You can request access to the personal data we hold about you.</p>
                            </div>
                          </li>
                          <li className="flex gap-2">
                            <div className="mt-1">
                              <Key className="h-4 w-4 text-branding-purple" />
                            </div>
                            <div>
                              <span className="font-semibold text-white">Right to erasure:</span>
                              <p className="text-white/80">You can request that we delete your personal data.</p>
                            </div>
                          </li>
                        </ul>
                      </section>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="terms" className="animate-fade-in">
                <Card className="overflow-hidden rounded-2xl border border-branding-red/20 bg-branding-dark/75 shadow-2xl shadow-branding-red/5 backdrop-blur-xl">
                  <CardContent className="p-0">
                    <div className="border-b border-branding-red/15 bg-gradient-to-br from-branding-red/15 via-branding-dark/70 to-branding-purple/10 p-6 sm:p-8">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl border border-branding-red/25 bg-branding-red/10 p-3">
                          <FileCheck className="h-5 w-5 text-branding-red" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-branding-red">Using Bravers</p>
                          <h2 className="mt-1 text-2xl font-bold text-white">Terms of Service</h2>
                        </div>
                      </div>
                      <p className="mt-4 text-sm text-gray-400">Last updated: May 12, 2026</p>
                    </div>
                    
                    <div className="space-y-4 p-4 sm:p-7">
                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-red pl-3 text-lg font-semibold text-white sm:text-xl">1. Introduction and Acceptance</h3>
                        <p className="text-white/80 leading-relaxed">
                          These Terms of Service govern your use of Bravers, a Discord bot providing security, moderation, giveaways and welcome features. By adding Bravers to your Discord server or using any of its features, you agree to these Terms. If you do not agree to these Terms, you may not use Bravers.
                        </p>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-red pl-3 text-lg font-semibold text-white sm:text-xl">2. Definitions</h3>
                        <div className="bg-branding-navy/30 rounded-md p-4 border border-branding-red/10">
                          <ul className="list-disc pl-5 text-white/80 space-y-2">
                            <li><span className="font-semibold text-white">Bravers (or "Bot"):</span> The Discord bot service providing security, moderation, and other features.</li>
                            <li><span className="font-semibold text-white">User:</span> Any individual who interacts with Bravers.</li>
                            <li><span className="font-semibold text-white">Server Owner:</span> The Discord user who has administrative ownership of a Discord server where Bravers is used.</li>
                            <li><span className="font-semibold text-white">Discord:</span> The platform (Discord Inc.) through which Bravers operates.</li>
                            <li><span className="font-semibold text-white">Bravers Development:</span> The developers and owners of the Bravers bot.</li>
                          </ul>
                        </div>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-red pl-3 text-lg font-semibold text-white sm:text-xl">3. Use of the Bot</h3>
                        <p className="text-white/80 leading-relaxed">
                          Bravers is designed to provide security and moderation functions for Discord servers. You may use Bravers only for lawful purposes and in accordance with these Terms. You agree not to:
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                          <div className="bg-branding-navy/30 p-4 rounded-lg border border-branding-red/10">
                            <div className="flex items-center gap-2 mb-3">
                              <AlertCircle className="h-5 w-5 text-branding-red" />
                              <h4 className="font-semibold text-white">Prohibited Actions</h4>
                            </div>
                            <ul className="list-disc pl-5 text-white/80 space-y-1">
                              <li>Use the bot to violate Discord's Terms of Service</li>
                              <li>Attempt to exploit, hack, or reverse-engineer the bot</li>
                              <li>Use the bot to distribute malicious content</li>
                              <li>Interfere with other users' ability to use the bot</li>
                            </ul>
                          </div>
                          <div className="bg-branding-navy/30 p-4 rounded-lg border border-branding-purple/10">
                            <div className="flex items-center gap-2 mb-3">
                              <Shield className="h-5 w-5 text-branding-purple" />
                              <h4 className="font-semibold text-white">Required Compliance</h4>
                            </div>
                            <ul className="list-disc pl-5 text-white/80 space-y-1">
                              <li>Configure the bot according to your needs</li>
                              <li>Ensure all users are aware of moderation actions</li>
                              <li>Use security features responsibly</li>
                              <li>Report any bugs or vulnerabilities to our team</li>
                            </ul>
                          </div>
                        </div>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-red pl-3 text-lg font-semibold text-white sm:text-xl">4. Service Availability and Changes</h3>
                        <p className="text-white/80 leading-relaxed">
                          We strive to keep Bravers operational at all times, but we do not guarantee 100% uptime. We may occasionally need to take the bot offline for maintenance or updates. We reserve the right to modify or discontinue, temporarily or permanently, the bot or any features within it without notice.
                        </p>
                        <div className="flex items-center p-3 bg-branding-purple/10 rounded-md border border-branding-purple/20">
                          <BookOpen className="text-branding-purple h-6 w-6 mr-3" />
                          <p className="text-white/90 italic">
                            We will make reasonable efforts to notify users of significant changes through our Discord support server or other communication channels.
                          </p>
                        </div>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-red pl-3 text-lg font-semibold text-white sm:text-xl">5. Data and Security</h3>
                        <p className="text-white/80 leading-relaxed">
                          Bravers takes security seriously. We implement various measures to protect your Discord server, but no system is entirely immune to potential threats. By using Bravers, you acknowledge that:
                        </p>
                        <ul className="list-disc pl-5 text-white/80 space-y-2">
                          <li>You are responsible for configuring security settings appropriately</li>
                          <li>We are not liable for security breaches not directly caused by our bot</li>
                          <li>Any data stored by Bravers is handled in accordance with our Privacy Policy</li>
                        </ul>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-red pl-3 text-lg font-semibold text-white sm:text-xl">6. Intellectual Property</h3>
                        <p className="text-white/80 leading-relaxed">
                          Bravers, including its code, design, logos, and name, is protected by intellectual property rights owned by Bravers Development. You may not duplicate, copy, or reuse any portion of the bot without express written permission from us.
                        </p>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-red pl-3 text-lg font-semibold text-white sm:text-xl">7. Limitation of Liability</h3>
                        <div className="bg-branding-navy/30 border border-branding-red/10 rounded-lg p-4">
                          <p className="text-white/80 leading-relaxed">
                            To the maximum extent permitted by law, we shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenue, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses resulting from:
                          </p>
                          <ul className="list-disc pl-5 text-white/80 mt-2 space-y-1">
                            <li>Your use or inability to use Bravers</li>
                            <li>Any unauthorized access to or use of our servers or data</li>
                            <li>Any interruption or cessation of transmission to or from the bot</li>
                            <li>Any bugs, viruses, or other harmful code that may be transmitted through the bot</li>
                          </ul>
                        </div>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-red pl-3 text-lg font-semibold text-white sm:text-xl">8. Termination</h3>
                        <p className="text-white/80 leading-relaxed">
                          We reserve the right to terminate or suspend access to Bravers immediately, without prior notice or liability, for any reason, including breach of these Terms. Upon termination, your right to use the bot will immediately cease.
                        </p>
                      </section>

                      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-red pl-3 text-lg font-semibold text-white sm:text-xl">9. Contact Us</h3>
                        <div className="bg-gradient-to-r from-branding-red/5 to-branding-purple/10 p-4 rounded-lg border border-branding-red/20 flex items-center">
                          <div className="mr-4">
                            <Shield className="h-8 w-8 text-branding-red" />
                          </div>
                          <div>
                            <p className="text-white/80 leading-relaxed">
                              If you have any questions about these Terms, please contact us at:
                            </p>
                            <a href="mailto:contact@braversbot.xyz" className="text-branding-red hover:underline block mt-2">
                              contact@braversbot.xyz
                            </a>
                            <p className="text-white/80 mt-2">
                              Or join our 
                              <a href="https://discord.gg/GcPyHcG6xE" target="_blank" rel="noopener noreferrer" className="text-branding-purple hover:underline mx-1">
                                support server
                              </a>
                              for assistance.
                            </p>
                          </div>
                        </div>
                      </section>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="premium" className="animate-fade-in">
                <Card className="overflow-hidden rounded-2xl border border-branding-purple/20 bg-branding-dark/75 shadow-2xl shadow-branding-purple/5 backdrop-blur-xl">
                  <CardContent className="p-0">
                    <div className="border-b border-branding-purple/15 bg-gradient-to-br from-branding-purple/15 via-branding-dark/70 to-branding-red/10 p-6 sm:p-8">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl border border-branding-purple/25 bg-branding-purple/10 p-3">
                          <Crown className="h-5 w-5 text-branding-purple" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-branding-purple">Purchases &amp; plans</p>
                          <h2 className="mt-1 text-2xl font-bold text-white">Premium Policy</h2>
                        </div>
                      </div>
                      <p className="mt-4 text-sm text-gray-400">Last updated: May 24, 2026</p>
                    </div>

                    <div className="space-y-4 p-4 sm:p-7">
                      <div className="flex items-start gap-3 rounded-lg border border-branding-red/30 bg-branding-red/10 p-4">
                        <AlertCircle className="h-5 w-5 text-branding-red shrink-0 mt-0.5" />
                        <p className="text-sm text-white/85">
                          <span className="font-semibold text-white">Scam warning:</span> Bravers staff
                          will never DM you offering premium. Never grant administrator permissions to
                          anyone in exchange for "free premium." We are not responsible for any damage
                          caused by permissions you grant to untrusted users.
                        </p>
                      </div>

                      <section className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">1. Plan Types</h3>
                        <ul className="list-disc pl-5 text-white/80 space-y-1">
                          <li><span className="text-white font-semibold">Free:</span> All core features, with limits on whitelists, owners, events and giveaways.</li>
                          <li><span className="text-white font-semibold">Guild Premium:</span> Bound to a single Discord server. Everyone in that server gains access to premium commands. $2/mo, $4.99/3mo, $18/yr.</li>
                          <li><span className="text-white font-semibold">User Premium:</span> Bound to a single Discord user. That user gains access to premium commands in any server where Bravers is present. $5/mo, $10/3mo, $35/yr.</li>
                        </ul>
                      </section>

                      <section className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">2. No Refunds</h3>
                        <p className="text-white/80 leading-relaxed">
                          All premium purchases are final. Once a payment is confirmed and premium is
                          activated, we do not issue refunds, partial refunds, credits or chargeback
                          accommodations under any circumstance. By purchasing premium you explicitly
                          waive any right to refund.
                        </p>
                      </section>

                      <section className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">3. Non-Transferable</h3>
                        <ul className="list-disc pl-5 text-white/80 space-y-1">
                          <li>Guild Premium cannot be transferred to a different server after activation.</li>
                          <li>User Premium cannot be transferred to a different Discord account.</li>
                          <li>Double-check the Guild ID / User ID you submit before completing payment.</li>
                        </ul>
                      </section>

                      <section className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">4. Account / Server Loss</h3>
                        <p className="text-white/80 leading-relaxed">
                          If the Discord server or user account that holds premium is suspended,
                          banned, deleted or otherwise lost, the premium is lost with it. Restoring
                          premium on a new server or account requires a new full-price purchase. We do
                          not migrate, refund or extend premium in these cases.
                        </p>
                      </section>

                      <section className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">5. Abuse & Termination</h3>
                        <p className="text-white/80 leading-relaxed">
                          We reserve the right to revoke premium without refund if it is used to
                          violate Discord's Terms of Service, our Terms of Service, to attack other
                          servers, or to facilitate fraud, chargebacks or any malicious activity.
                        </p>
                      </section>

                      <section className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">6. Activation Flow</h3>
                        <p className="text-white/80 leading-relaxed">
                          After submitting the premium request form, you must join our support server
                          and open a premium ticket. Staff will verify your details, collect payment,
                          and activate premium. Until staff confirms activation, no premium features
                          are granted.
                        </p>
                      </section>

                      <section className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                        <h3 className="border-l-2 border-branding-purple pl-3 text-lg font-semibold text-white sm:text-xl">7. Price Changes</h3>
                        <p className="text-white/80 leading-relaxed">
                          We may adjust premium pricing at any time. Existing active premium periods
                          will not be affected; price changes apply to new purchases and renewals only.
                        </p>
                      </section>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
      </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Policy;
