import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Bug, MessageSquare, AlertTriangle, UserX, ExternalLink, Send, CheckCircle, User, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

type TopicType = 'bug' | 'suggestion' | 'not-working' | 'report-user' | '';

const SUPPORT_SERVER = 'https://discord.gg/GcPyHcG6xE';

const ReportBug = () => {
  const { user, isAuthenticated, login } = useAuth();
  const [topic, setTopic] = useState<TopicType>('');
  const [message, setMessage] = useState('');
  const [abuserId, setAbuserId] = useState('');
  const [abuseDescription, setAbuseDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const getTopicLabel = (topicType: TopicType) => {
    switch (topicType) {
      case 'bug': return 'Bug Report';
      case 'suggestion': return 'Suggestion/Improvements';
      case 'not-working': return 'Not Working';
      case 'report-user': return 'Report User for Abuse';
      default: return '';
    }
  };

  const getTopicColor = (topicType: TopicType) => {
    switch (topicType) {
      case 'bug': return 0xFF4444;
      case 'suggestion': return 0x4CAF50;
      case 'not-working': return 0xFFA500;
      case 'report-user': return 0x9C27B0;
      default: return 0x5865F2;
    }
  };

  const validateDiscordId = (id: string) => /^\d{17,19}$/.test(id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!topic) {
      toast.error('Please select a topic');
      return;
    }

    if (topic === 'bug' || topic === 'suggestion') {
      if (message.length < 500) {
        toast.error(`Message must be at least 500 characters (currently ${message.length})`);
        return;
      }
      if (message.length > 2000) {
        toast.error('Message cannot exceed 2000 characters');
        return;
      }
    }

    if (topic === 'report-user') {
      if (!validateDiscordId(abuserId)) {
        toast.error('Please enter a valid Abuser Discord ID (17-19 digits)');
        return;
      }
      if (abuseDescription.length < 10) {
        toast.error(`Description must be at least 10 characters (currently ${abuseDescription.length})`);
        return;
      }
      if (abuseDescription.length > 1000) {
        toast.error('Description cannot exceed 1000 characters');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const embed: any = {
        title: `📋 ${getTopicLabel(topic)}`,
        color: getTopicColor(topic),
        fields: [
          {
            name: '👤 Reporter Discord ID',
            value: `\`${user?.id}\``,
            inline: true
          },
          {
            name: '🏷️ Username',
            value: `@${user?.username}`,
            inline: true
          },
          {
            name: '📌 Topic',
            value: getTopicLabel(topic),
            inline: true
          }
        ],
        timestamp: new Date().toISOString(),
        footer: {
          text: 'Bravers Bug Report System'
        }
      };

      if (topic === 'bug' || topic === 'suggestion') {
        embed.fields.push({
          name: '📝 Description',
          value: message.substring(0, 1024),
          inline: false
        });
        if (message.length > 1024) {
          embed.fields.push({
            name: '📝 Description (continued)',
            value: message.substring(1024, 2000),
            inline: false
          });
        }
      }

      if (topic === 'report-user') {
        embed.fields.push({
          name: '🚫 Reported User ID',
          value: `\`${abuserId}\``,
          inline: true
        });
        embed.fields.push({
          name: '📝 Abuse Description',
          value: abuseDescription,
          inline: false
        });
      }

      const { data, error: fnError } = await supabase.functions.invoke('send-report', {
        body: { embeds: [embed] }
      });

      if (fnError) {
        throw new Error(fnError.message || 'Failed to submit report');
      }

      setIsSubmitted(true);
      toast.success('Report submitted successfully!');
      
      setTopic('');
      setMessage('');
      setAbuserId('');
      setAbuseDescription('');
    } catch (error) {
      toast.error('Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setIsSubmitted(false);
    setTopic('');
  };

  // Login Required Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-branding-dark">
        <Helmet>
          <title>Report Bug | Bravers Discord Bot</title>
          <meta name="description" content="Report bugs, suggest improvements, or report abusive users for Bravers Discord Bot." />
        </Helmet>
        
        <Navbar />
        
        <main className="pt-20 pb-16">
          <div className="container mx-auto px-4 max-w-md">
            <div className="text-center pt-16">
              <div className="relative inline-block mb-6">
                <div className="absolute inset-0 bg-branding-purple/30 rounded-full blur-2xl animate-pulse"></div>
                <div className="relative w-24 h-24 rounded-full bg-gradient-to-r from-branding-purple to-branding-red p-[3px]">
                  <div className="w-full h-full rounded-full bg-branding-darker flex items-center justify-center">
                    <LogIn className="h-10 w-10 text-white" />
                  </div>
                </div>
              </div>
              
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-3">
                Login Required
              </h1>
              <p className="text-white/60 text-sm mb-8 max-w-sm mx-auto">
                Please login with Discord to submit reports. This helps us verify your identity and contact you for updates.
              </p>
              
              <Button 
                onClick={login}
                className="bg-[#5865F2] hover:bg-[#4752C4] text-white px-8 py-3 text-base"
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                </svg>
                Login with Discord
              </Button>
              
              <p className="text-white/40 text-xs mt-6">
                Don't have Discord? <a href="https://discord.com/register" target="_blank" rel="noopener noreferrer" className="text-branding-purple hover:underline">Create an account</a>
              </p>
            </div>
          </div>
        </main>
        
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-branding-dark">
      <Helmet>
        <title>Report Bug | Bravers Discord Bot</title>
        <meta name="description" content="Report bugs, suggest improvements, or report abusive users for Bravers Discord Bot." />
      </Helmet>
      
      <Navbar />
      
      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          {/* Header */}
          <div className="text-center mb-8 pt-8">
            <div className="inline-flex items-center justify-center p-2 bg-branding-red/10 rounded-lg mb-3">
              <Bug className="h-5 w-5 text-branding-red" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
              Report & Feedback
            </h1>
            <p className="text-white/60 text-sm max-w-md mx-auto">
              Help us improve Bravers by reporting bugs, suggesting features, or reporting abusive users.
            </p>
          </div>

          {isSubmitted ? (
            <div className="bg-branding-dark/50 border border-branding-green/30 rounded-xl p-6 text-center">
              <CheckCircle className="h-12 w-12 text-branding-green mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-white mb-2">Report Submitted!</h2>
              <p className="text-white/60 text-sm mb-4">
                Thank you for your feedback. Join our support server for updates on your report.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a href={SUPPORT_SERVER} target="_blank" rel="noopener noreferrer">
                  <Button className="bg-[#5865F2] hover:bg-[#4752C4] text-white text-sm">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Join Support Server
                  </Button>
                </a>
                <Button variant="outline" onClick={resetForm} className="border-white/20 text-white hover:bg-white/10 text-sm">
                  Submit Another Report
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Logged in user info */}
              <div className="bg-branding-dark/50 border border-white/10 rounded-xl p-4">
                <Label className="text-white text-sm font-medium mb-2 block">
                  Logged in as
                </Label>
                <div className="flex items-center gap-3 p-3 bg-branding-darker/80 rounded-lg border border-branding-purple/30">
                  <img 
                    src={user?.avatar} 
                    alt="Avatar" 
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">{user?.globalName || user?.username}</p>
                    <p className="text-gray-400 text-xs">@{user?.username} • {user?.id}</p>
                  </div>
                  <User className="h-4 w-4 text-branding-purple" />
                </div>
              </div>

              {/* Topic Selection */}
              <div className="bg-branding-dark/50 border border-white/10 rounded-xl p-4">
                <Label className="text-white text-sm font-medium mb-2 block">
                  Select Topic <span className="text-branding-red">*</span>
                </Label>
                <Select value={topic} onValueChange={(value: TopicType) => setTopic(value)}>
                  <SelectTrigger className="bg-branding-dark/80 border-white/20 text-white text-sm">
                    <SelectValue placeholder="Choose a topic..." />
                  </SelectTrigger>
                  <SelectContent className="bg-branding-dark border-white/20">
                    <SelectItem value="bug" className="text-white hover:bg-white/10">
                      <div className="flex items-center gap-2">
                        <Bug className="h-4 w-4 text-red-400" />
                        Report a Bug
                      </div>
                    </SelectItem>
                    <SelectItem value="suggestion" className="text-white hover:bg-white/10">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-green-400" />
                        Suggestion/Improvements
                      </div>
                    </SelectItem>
                    <SelectItem value="not-working" className="text-white hover:bg-white/10">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-orange-400" />
                        Not Working
                      </div>
                    </SelectItem>
                    <SelectItem value="report-user" className="text-white hover:bg-white/10">
                      <div className="flex items-center gap-2">
                        <UserX className="h-4 w-4 text-purple-400" />
                        Report User for Abuse
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Bug Report / Suggestion Form */}
              {(topic === 'bug' || topic === 'suggestion') && (
                <div className="bg-branding-dark/50 border border-white/10 rounded-xl p-4 animate-fade-in">
                  <Label className="text-white text-sm font-medium mb-2 block">
                    {topic === 'bug' ? 'Describe the Bug' : 'Your Suggestion'} <span className="text-branding-red">*</span>
                  </Label>
                  <Textarea
                    placeholder={topic === 'bug' 
                      ? "Describe the bug in detail. Include steps to reproduce, expected behavior, and what actually happened..."
                      : "Describe your suggestion or improvement idea in detail..."
                    }
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="bg-branding-dark/80 border-white/20 text-white placeholder:text-white/40 text-sm min-h-[150px]"
                    maxLength={2000}
                  />
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-white/40 text-xs">
                      Minimum 500 characters required
                    </p>
                    <p className={`text-xs ${message.length < 500 ? 'text-orange-400' : 'text-green-400'}`}>
                      {message.length}/2000
                    </p>
                  </div>
                  <div className="mt-3 p-3 bg-[#5865F2]/10 border border-[#5865F2]/30 rounded-lg">
                    <p className="text-white/70 text-xs flex items-center gap-2">
                      <ExternalLink className="h-3.5 w-3.5" />
                      Join our <a href={SUPPORT_SERVER} target="_blank" rel="noopener noreferrer" className="text-[#5865F2] hover:underline">Support Server</a> for updates on your report!
                    </p>
                  </div>
                </div>
              )}

              {/* Not Working Info */}
              {topic === 'not-working' && (
                <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-5 animate-fade-in">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-orange-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-white font-medium text-sm mb-2">Bot Not Working?</h3>
                      <p className="text-white/70 text-xs mb-3">
                        Please join our Support Server and check the <strong>#status</strong> and <strong>#updates</strong> channels for the latest information about bot status and maintenance.
                      </p>
                      <a href={SUPPORT_SERVER} target="_blank" rel="noopener noreferrer">
                        <Button className="bg-[#5865F2] hover:bg-[#4752C4] text-white text-sm">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Join Support Server
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Report User Form */}
              {topic === 'report-user' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="bg-branding-dark/50 border border-white/10 rounded-xl p-4">
                    <Label className="text-white text-sm font-medium mb-2 block">
                      Abuser's Discord ID <span className="text-branding-red">*</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="Enter abuser's Discord ID (numbers only)"
                      value={abuserId}
                      onChange={(e) => setAbuserId(e.target.value.replace(/\D/g, ''))}
                      className="bg-branding-dark/80 border-white/20 text-white placeholder:text-white/40 text-sm"
                      maxLength={19}
                    />
                    <p className="text-white/40 text-xs mt-1.5">
                      Right-click their profile → Copy User ID (17-19 digits)
                    </p>
                  </div>

                  <div className="bg-branding-dark/50 border border-white/10 rounded-xl p-4">
                    <Label className="text-white text-sm font-medium mb-2 block">
                      What did they do? <span className="text-branding-red">*</span>
                    </Label>
                    <Textarea
                      placeholder="Explain what the user did to abuse Bravers..."
                      value={abuseDescription}
                      onChange={(e) => setAbuseDescription(e.target.value)}
                      className="bg-branding-dark/80 border-white/20 text-white placeholder:text-white/40 text-sm min-h-[100px]"
                      maxLength={1000}
                    />
                    <div className="flex justify-between items-center mt-2">
                      <p className="text-white/40 text-xs">
                        Minimum 10 characters required
                      </p>
                      <p className={`text-xs ${abuseDescription.length < 10 ? 'text-orange-400' : 'text-green-400'}`}>
                        {abuseDescription.length}/1000
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-[#5865F2]/10 border border-[#5865F2]/30 rounded-lg">
                    <p className="text-white/70 text-xs flex items-center gap-2">
                      <ExternalLink className="h-3.5 w-3.5" />
                      Join our <a href={SUPPORT_SERVER} target="_blank" rel="noopener noreferrer" className="text-[#5865F2] hover:underline">Support Server</a> for updates after submitting!
                    </p>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              {topic && topic !== 'not-working' && (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-branding-purple to-branding-red text-white py-3 text-sm font-medium hover:opacity-90 transition-all"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Submitting...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Send className="h-4 w-4" />
                      Submit Report
                    </span>
                  )}
                </Button>
              )}
            </form>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ReportBug;