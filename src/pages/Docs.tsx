
import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { useLocation } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from "@/components/ui/badge";
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { 
  Code, 
  Terminal, 
  BookOpen, 
  Zap, 
  Shield, 
  ArrowRight, 
  Copy, 
  Check,
  Play,
  Database,
  Server,
  Lock,
  Bell,
  MessageSquare,
  Users,
  Settings,
  Activity,
  Sparkles,
  Cpu,
  Globe,
  Music,
  Volume2,
  Mic,
  GamepadIcon,
  Heart,
  Eye,
  Star,
  Crown,
  UserPlus,
  Bot,
  Headphones,
  Gift,
  Search,
  Filter,
  Command,
  Hash,
  AlertTriangle,
  Info,
  Laugh,
  ChevronDown,
  ChevronUp,
  ExternalLink
} from 'lucide-react';

const Docs = () => {
  const location = useLocation();
  const [copiedCode, setCopiedCode] = useState('');
  const [activeSection, setActiveSection] = useState('getting-started');
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['security']);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const sectionRefs = useRef<{ [key: string]: HTMLElement | null }>({});

  // Scroll animations
  const heroAnim = useScrollAnimation({ threshold: 0.1 });
  const statsAnim = useScrollAnimation({ threshold: 0.2 });
  const commandsAnim = useScrollAnimation({ threshold: 0.1 });

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const scrollToSection = (sectionId: string) => {
    const element = sectionRefs.current[sectionId];
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start',
        inline: 'nearest'
      });
      setActiveSection(sectionId);
    }
  };

  const scrollToCommand = (categoryId: string, commandText: string) => {
    // First scroll to the category
    const element = sectionRefs.current[categoryId];
    if (element) {
      // Expand the category if it's not already expanded
      if (!expandedCategories.includes(categoryId)) {
        setExpandedCategories(prev => [...prev, categoryId]);
      }
      
      // Scroll to the category with a slight delay to allow expansion
      setTimeout(() => {
        element.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start',
          inline: 'nearest'
        });
        setActiveSection(categoryId);
        
        // Highlight the specific command
        setTimeout(() => {
          const commandElements = element.querySelectorAll('code');
          commandElements.forEach(el => {
            if (el.textContent === commandText) {
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              el.classList.add('bg-branding-red/20', 'border-branding-red/50', 'border-2', 'rounded', 'px-2', 'py-1');
              setTimeout(() => {
                el.classList.remove('bg-branding-red/20', 'border-branding-red/50', 'border-2', 'rounded', 'px-2', 'py-1');
              }, 3000);
            }
          });
        }, 500);
      }, 100);
    }
    
    // Clear search and hide suggestions
    setSearchTerm('');
    setShowSuggestions(false);
  };

  // Handle URL hash on page load and hash changes
  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && sectionRefs.current[hash]) {
      // Expand the category if it's collapsible
      if (!expandedCategories.includes(hash)) {
        setExpandedCategories(prev => [...prev, hash]);
      }
      
      // Scroll to the section after a brief delay
      setTimeout(() => {
        scrollToSection(hash);
      }, 300);
    }
  }, [location.hash]);

  // Intersection Observer for active section detection
  useEffect(() => {
    const observers = new Map();
    
    Object.keys(sectionRefs.current).forEach(sectionId => {
      const element = sectionRefs.current[sectionId];
      if (element) {
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              setActiveSection(sectionId);
              // Update URL hash without scrolling
              window.history.replaceState(null, '', `#${sectionId}`);
            }
          },
          { threshold: 0.3 }
        );
        observer.observe(element);
        observers.set(sectionId, observer);
      }
    });

    return () => {
      observers.forEach(observer => observer.disconnect());
    };
  }, []);

  const sections = [
    { id: 'getting-started', title: 'Getting Started', icon: Zap, seoKeywords: 'bravers bot setup, discord bot tutorial, bot installation guide' },
    { id: 'security', title: 'Security System', icon: Shield, seoKeywords: 'discord antinuke, antinuke bot, anti nuke commands, discord security bot, server protection' },
    { id: 'message', title: 'Message System', icon: MessageSquare, seoKeywords: 'discord autoresponder, welcome message bot, custom messages discord' },
    { id: 'automod', title: 'Auto Moderation', icon: Bot, seoKeywords: 'discord automod, auto moderation bot, discord filter bot, spam protection' },
    { id: 'moderation', title: 'Moderation', icon: AlertTriangle, seoKeywords: 'discord moderation bot, mod commands, discord admin bot, server management' },
    { id: 'fun', title: 'Fun & Games', icon: Laugh, seoKeywords: 'discord fun commands, discord game bot, entertainment bot, discord activities' },
    { id: 'games', title: 'Games', icon: GamepadIcon, seoKeywords: 'discord game commands, interactive games discord, discord mini games, trivia bot' },
    { id: 'ignore', title: 'Ignore System', icon: Eye, seoKeywords: 'discord ignore commands, channel ignore, user ignore system' },
    { id: 'server', title: 'Server Management', icon: Server, seoKeywords: 'discord server bot, server management commands, discord admin tools' },
    { id: 'voice', title: 'Voice Controls', icon: Headphones, seoKeywords: 'discord voice bot, voice channel commands, voice controls discord' },
    { id: 'welcomer', title: 'Welcomer System', icon: UserPlus, seoKeywords: 'discord welcomer bot, welcome message, greet system, discord greeter' },
    { id: 'giveaway', title: 'Giveaway System', icon: Gift, seoKeywords: 'discord giveaway bot, giveaway commands, discord contest bot' },
    { id: 'music', title: 'Music Commands', icon: Music, seoKeywords: 'discord music bot, music commands, discord music player, spotify discord bot' },
  ];

  const setupSteps = [
    {
      title: 'Invite Bravers',
      description: 'Add Bravers to your server and choose the role permissions it needs.',
      action: 'Invite Bravers',
      accent: 'from-branding-red/20 to-branding-purple/20',
      code: 'invite bravers'
    },
    {
      title: 'Drag Bravers role above all roles',
      description: 'Make sure Bravers is highest in the role hierarchy so it can enforce protection correctly.',
      action: 'Role priority',
      accent: 'from-emerald-500/20 to-cyan-500/20',
      tip: 'Animated example showing Bravers above the rest.'
    },
    {
      title: 'Enable anti-nuke protection',
      description: 'Run the anti-nuke command to activate the security system.',
      action: '?antinuke enable',
      accent: 'from-orange-500/20 to-red-500/20',
      code: '?antinuke enable'
    },
    {
      title: 'Select your mode and finish',
      description: 'Pick the protection mode that matches your server and you are ready to go.',
      action: 'Select mode',
      accent: 'from-branding-purple/20 to-indigo-500/20',
      code: 'Choose mode → Done'
    }
  ];

  // Define types for better type safety
  interface Command {
    cmd: string;
    desc: string;
    example: string;
  }

  interface Subsection {
    name: string;
    commands: Command[];
  }

  interface Variable {
    var: string;
    desc: string;
  }

  interface CategoryBase {
    title: string;
    icon: any;
    gradient: string;
    description: string;
  }

  interface CategoryWithCommands extends CategoryBase {
    commands: Command[];
  }

  interface CategoryWithSubsections extends CategoryBase {
    subsections: Subsection[];
  }

  interface CategoryWithVariables extends CategoryBase {
    commands: Command[];
    variables: Variable[];
  }

  type Category = CategoryWithCommands | CategoryWithSubsections | CategoryWithVariables;

  const commandCategories: Record<string, Category> = {
    music: {
      title: 'Music Commands',
      icon: Music,
      gradient: 'from-purple-500 to-pink-600',
      description: 'High-quality music streaming with advanced controls. Temporarily disabled while maintenance is in progress.',
      commands: [
        { cmd: '?play <music/song>', desc: 'Play music from various sources (YouTube, Spotify, SoundCloud)', example: '?play never gonna give you up' },
        { cmd: '?search <song name>', desc: 'Search for songs without playing immediately', example: '?search bohemian rhapsody' },
        { cmd: '?loop', desc: 'Toggle loop mode for current track or queue', example: '?loop' },
        { cmd: '?autoplay', desc: 'Enable smart autoplay recommendations', example: '?autoplay' },
        { cmd: '?nowplaying', desc: 'Display current track information', example: '?nowplaying' },
        { cmd: '?shuffle', desc: 'Shuffle the current queue', example: '?shuffle' },
        { cmd: '?stop', desc: 'Stop playback and clear queue', example: '?stop' },
        { cmd: '?skip', desc: 'Skip to next track', example: '?skip' },
        { cmd: '?seek', desc: 'Seek to specific time in track', example: '?seek 1:30' },
        { cmd: '?join', desc: 'Join your voice channel', example: '?join' },
        { cmd: '?disconnect', desc: 'Leave voice channel', example: '?disconnect' },
        { cmd: '?replay', desc: 'Replay current track from beginning', example: '?replay' },
        { cmd: '?queue', desc: 'View current music queue', example: '?queue' },
        { cmd: '?clearqueue', desc: 'Clear entire music queue', example: '?clearqueue' },
        { cmd: '?pause', desc: 'Pause current playback', example: '?pause' },
        { cmd: '?resume', desc: 'Resume paused playback', example: '?resume' },
        { cmd: '?volume', desc: 'Adjust playback volume (0-100)', example: '?volume 75' },
        { cmd: '?filter', desc: 'Apply audio filters', example: '?filter bassboost' },
        { cmd: '?filter enable', desc: 'Enable specific audio filter', example: '?filter enable nightcore' },
        { cmd: '?filter disable', desc: 'Disable audio filters', example: '?filter disable' }
      ]
    },
    security: {
      title: 'Security System',
      icon: Shield,
      gradient: 'from-red-500 to-orange-600',
      description: 'Military-grade server protection and anti-nuke systems',
      subsections: [
        {
          name: 'Anti-Nuke Protection System',
          commands: [
            { cmd: '?antinuke', desc: 'Antinuke Security Suite - Safeguard your server from malicious actions with automated protection measures. Features: Auto-ban suspicious admin activities, Whitelist protection system, Real-time security monitoring, Instant threat neutralization', example: '?antinuke' },
            { cmd: '?antinuke enable', desc: 'Enable quantum anti-nuke protection with automated threat detection and response', example: '?antinuke enable' },
            { cmd: '?antinuke disable', desc: 'Disable anti-nuke system completely', example: '?antinuke disable' }
          ]
        },
        {
          name: 'Anti-Nuke Bypass/Whitelist',
          commands: [
            { cmd: '?whitelist', desc: 'Whitelist System - Grant immunity to security measures for trusted members', example: '?whitelist' },
            { cmd: '?whitelist @user', desc: 'Add user to trusted whitelist with Anti-ban immunity, Anti-kick protection, Channel management, and Role controls', example: '?whitelist @admin' },
            { cmd: '?unwhitelist', desc: 'Remove user from whitelist and revoke protection bypass', example: '?unwhitelist @user' },
            { cmd: '?whitelisted', desc: 'List all whitelisted users with their protection status', example: '?whitelisted' },
            { cmd: '?whitelist reset', desc: 'Reset entire whitelist and remove all protection bypasses', example: '?whitelist reset' }
          ]
        },
        {
          name: 'Extraowner/Ownership Management',
          commands: [
            { cmd: '?extraowner', desc: 'Privilege Delegation System - Grant limited administrative capabilities to trusted members', example: '?extraowner' },
            { cmd: '?extraowner set @user', desc: 'Assign extraowner privileges with ability to modify security settings, manage whitelists, and configure protection systems', example: '?extraowner set @user' },
            { cmd: '?extraowner view', desc: 'View all extra owners and their privilege scope', example: '?extraowner view' },
            { cmd: '?extraowner remove @user', desc: 'Remove a single extra owner without resetting the full list', example: '?extraowner remove @user' },
            { cmd: '?extraowner reset', desc: 'Revoke all extraowner privileges and reset delegation system', example: '?extraowner reset' }
          ]
        },
        {
          name: 'Antinuke Recovery',
          commands: [
            { cmd: '?antinukerecovery', desc: 'View antinuke recovery options and server snapshots', example: '?antinukerecovery' },
            { cmd: '?antinukerecover', desc: 'Open recovery options and restore an available server snapshot', example: '?antinukerecover' },
            { cmd: '?antinukerecovery <ID>', desc: 'Restore a server snapshot using its recovery ID', example: '?antinukerecovery 123456' }
          ]
        },
        {
          name: 'Antinuke Protection Mode',
          commands: [
            { cmd: '?antinukemode', desc: 'View the active protection mode, status, and event counters', example: '?antinukemode' },
            { cmd: '?antinukemode strict', desc: 'Use maximum protection with immediate action against unwhitelisted threats', example: '?antinukemode strict' },
            { cmd: '?antinukemode production', desc: 'Use balanced protection designed to reduce false positives on active servers', example: '?antinukemode production' },
            { cmd: '?antinukemode limit', desc: 'Use threshold-based protection that punishes after configured action limits are reached', example: '?antinukemode limit' },
            { cmd: '?antinuke instantpunishment', desc: 'View instant punishment status for every protected event', example: '?antinuke instantpunishment' },
            { cmd: '?antinuke instantpunishment edit', desc: 'Toggle instant punishment for individual protected events', example: '?antinuke instantpunishment edit' }
          ]
        },
        {
          name: 'Antinuke Logs',
          commands: [
            { cmd: '?logchannel #channel', desc: 'Set the channel used for antinuke security logs', example: '?logchannel #security-logs' },
            { cmd: '?logchannel disable', desc: 'Remove the antinuke log channel and disable logging', example: '?logchannel disable' }
          ]
        },
        {
          name: 'Night-Mode Protection System',
          commands: [
            { cmd: '?nightmode', desc: 'Nightmode Security Protocol - Automatically secure your server by temporarily revoking dangerous permissions', example: '?nightmode' },
            { cmd: '?nightmode enable', desc: 'Enable automated permission lockdown with role hierarchy protection, instant configuration restore, and admin activity monitoring', example: '?nightmode enable' },
            { cmd: '?nightmode disable', desc: 'Disable night mode and restore normal permissions', example: '?nightmode disable' }
          ]
        }
      ]
    },
    message: {
      title: 'Message System',
      icon: MessageSquare,
      gradient: 'from-blue-500 to-cyan-600',
      description: 'Advanced message tracking and utility commands',
      subsections: [
        {
          name: 'Message Tracking',
          commands: [
            { cmd: '?message leaderboard daily', desc: 'Daily message leaderboard', example: '?message leaderboard daily' },
            { cmd: '?message leaderboard weekly', desc: 'Weekly message leaderboard', example: '?message leaderboard weekly' },
            { cmd: '?message leaderboard monthly', desc: 'Monthly message leaderboard', example: '?message leaderboard monthly' },
            { cmd: '?message leaderboard yearly', desc: 'Yearly message leaderboard', example: '?message leaderboard yearly' },
            { cmd: '?message leaderboard', desc: 'All-time message leaderboard', example: '?message leaderboard' },
            { cmd: '?message resetguild', desc: 'Reset guild message stats', example: '?message resetguild' },
            { cmd: '?message reset <user>', desc: 'Reset user message stats', example: '?message reset @user' }
          ]
        },
        {
          name: 'Utility Commands',
          commands: [
            { cmd: '?stats', desc: 'Bot statistics and performance', example: '?stats' },
            { cmd: '?invite', desc: 'Get bot invite link', example: '?invite' },
            { cmd: '?serverinfo', desc: 'Detailed server information', example: '?serverinfo' },
            { cmd: '?userinfo', desc: 'User profile information', example: '?userinfo @user' },
            { cmd: '?roleinfo', desc: 'Role information and stats', example: '?roleinfo @role' },
            { cmd: '?unbanall', desc: 'Unban all banned users', example: '?unbanall' },
            { cmd: '?joined-at', desc: 'When user joined server', example: '?joined-at @user' },
            { cmd: '?ping', desc: 'Bot latency and response time', example: '?ping' },
            { cmd: '?badges', desc: 'User badges and achievements', example: '?badges @user' },
            { cmd: '?banner user', desc: 'User profile banner', example: '?banner user @user' },
            { cmd: '?banner server', desc: 'Server banner image', example: '?banner server' },
            { cmd: '?permissions <user>', desc: 'User permissions in server', example: '?permissions @user' },
            { cmd: '?timer', desc: 'Set countdown timer', example: '?timer 5m Study break' }
          ]
        },
        {
          name: 'General Commands',
          commands: [
            { cmd: '?afk', desc: 'Set AFK status with reason', example: '?afk going to sleep' },
            { cmd: '?avatar', desc: 'Display user avatar', example: '?avatar @user' },
            { cmd: '?banner', desc: 'Display user banner', example: '?banner @user' },
            { cmd: '?servericon', desc: 'Display server icon', example: '?servericon' },
            { cmd: '?membercount', desc: 'Current member count', example: '?membercount' },
            { cmd: '?hash', desc: 'Generate hash for text', example: '?hash hello world' },
            { cmd: '?snipe', desc: 'Show recently deleted messages', example: '?snipe' }
          ]
        },
        {
          name: 'List Commands',
          commands: [
            { cmd: '?list boosters', desc: 'List server boosters', example: '?list boosters' },
            { cmd: '?list inrole', desc: 'List users in specific role', example: '?list inrole @Member' },
            { cmd: '?list emojis', desc: 'List server emojis', example: '?list emojis' },
            { cmd: '?list bots', desc: 'List all bots in server', example: '?list bots' },
            { cmd: '?list admins', desc: 'List server administrators', example: '?list admins' },
            { cmd: '?list invoice', desc: 'List server invites', example: '?list invoice' },
            { cmd: '?list mods', desc: 'List server moderators', example: '?list mods' },
            { cmd: '?list early', desc: 'List early supporters', example: '?list early' },
            { cmd: '?list activedeveloper', desc: 'List active developers', example: '?list activedeveloper' },
            { cmd: '?list createpos', desc: 'List creation positions', example: '?list createpos' },
            { cmd: '?list roles', desc: 'List all server roles', example: '?list roles' }
          ]
        }
      ]
    },
    automod: {
      title: 'Auto Moderation',
      icon: Bot,
      gradient: 'from-indigo-500 to-purple-600',
      description: 'Protect your server with comprehensive AI-powered moderation tools',
      subsections: [
        {
          name: 'Automod Core',
          commands: [
            { cmd: '?automod', desc: 'View comprehensive automod configuration and protection status', example: '?automod' },
            { cmd: '?automod enable', desc: 'Enable automod protection with AI-powered content filtering and threat detection', example: '?automod enable' },
            { cmd: '?automod disable', desc: 'Disable automod completely and turn off all protection measures', example: '?automod disable' },
            { cmd: '?automod punishment', desc: 'Configure punishment types including warnings, mutes, kicks, and bans', example: '?automod punishment warn' },
            { cmd: '?automod config', desc: 'View current automod settings and protection parameters', example: '?automod config' },
            { cmd: '?automod logging', desc: 'Set up moderation logs for tracking all automod actions', example: '?automod logging #logs' }
          ]
        },
        {
          name: 'Blacklist Word System',
          commands: [
            { cmd: '?blacklistword', desc: 'View blacklisted words and filter configuration', example: '?blacklistword' },
            { cmd: '?blacklistword add <word>', desc: 'Add word to blacklist with automatic detection and punishment', example: '?blacklistword add spam' },
            { cmd: '?blacklistword remove <word>', desc: 'Remove word from blacklist and stop filtering', example: '?blacklistword remove word' },
            { cmd: '?blacklistword reset', desc: 'Reset entire blacklist and clear all filtered words', example: '?blacklistword reset' },
            { cmd: '?blacklistword config', desc: 'Configure blacklist settings and sensitivity levels', example: '?blacklistword config' },
            { cmd: '?blacklistword bypass add <user/role>', desc: 'Add bypass for user/role to ignore blacklist filtering', example: '?blacklistword bypass add @mod' },
            { cmd: '?blacklistword bypass remove <user/role>', desc: 'Remove bypass and apply blacklist filtering', example: '?blacklistword bypass remove @user' },
            { cmd: '?blacklistword bypass show', desc: 'Show complete bypass list and exempted users/roles', example: '?blacklistword bypass show' }
          ]
        },
        {
          name: 'Automod Ignore System',
          commands: [
            { cmd: '?automod ignore channel', desc: 'Ignore channel from automod monitoring and filtering', example: '?automod ignore channel #staff' },
            { cmd: '?automod ignore role', desc: 'Ignore role from automod with complete exemption', example: '?automod ignore role @Moderator' },
            { cmd: '?automod ignore show', desc: 'Show all ignored channels/roles and exemption status', example: '?automod ignore show' },
            { cmd: '?automod ignore reset', desc: 'Reset ignore list and apply monitoring to all channels/roles', example: '?automod ignore reset' },
            { cmd: '?automod unignore', desc: 'Remove from ignore list and restore monitoring', example: '?automod unignore' },
            { cmd: '?automod unignore channel', desc: 'Unignore specific channel and resume automod monitoring', example: '?automod unignore channel #general' },
            { cmd: '?automod unignore role', desc: 'Unignore specific role and apply automod filtering', example: '?automod unignore role @Member' }
          ]
        }
      ]
    },
    moderation: {
      title: 'Moderation Commands',
      icon: AlertTriangle,
      gradient: 'from-yellow-500 to-red-600',
      description: 'Comprehensive moderation tools for server management',
      commands: [
        { cmd: '?warn', desc: 'Issue warning to user', example: '?warn @user breaking rules' },
        { cmd: '?clearwarns', desc: 'Clear user warnings', example: '?clearwarns @user' },
        { cmd: '?ban', desc: 'Ban user from server', example: '?ban @user spamming' },
        { cmd: '?kick', desc: 'Kick user from server', example: '?kick @user inappropriate behavior' },
        { cmd: '?mute', desc: 'Mute user temporarily', example: '?mute @user 1h' },
        { cmd: '?nick', desc: 'Change user nickname', example: '?nick @user NewName' },
        { cmd: '?nuke', desc: 'Recreate channel (delete all messages)', example: '?nuke' },
        { cmd: '?role', desc: 'Manage user roles', example: '?role add @user Member' },
        { cmd: '?roleicon', desc: 'Set role icon', example: '?roleicon @role 🎵' },
        { cmd: '?role all', desc: 'Give role to all members', example: '?role all @Member' },
        { cmd: '?role bots', desc: 'Give role to all bots', example: '?role bots @Bot' },
        { cmd: '?role create', desc: 'Create new role', example: '?role create VIP' },
        { cmd: '?role delete', desc: 'Delete existing role', example: '?role delete @OldRole' },
        { cmd: '?role humans', desc: 'Give role to all humans', example: '?role humans @Human' },
        { cmd: '?lockall', desc: 'Lock all channels', example: '?lockall emergency' },
        { cmd: '?unlockall', desc: 'Unlock all channels', example: '?unlockall' },
        { cmd: '?steal', desc: 'Steal emoji from other servers', example: '?steal :emoji:' },
        { cmd: '?unban', desc: 'Unban user from server', example: '?unban @user' },
        { cmd: '?unhide', desc: 'Unhide channel', example: '?unhide #channel' },
        { cmd: '?unhideall', desc: 'Unhide all channels', example: '?unhideall' },
        { cmd: '?unlock', desc: 'Unlock specific channel', example: '?unlock #general' },
        { cmd: '?removerole bots', desc: 'Remove role from all bots', example: '?removerole bots @Role' },
        { cmd: '?removerole humans', desc: 'Remove role from all humans', example: '?removerole humans @Role' },
        { cmd: '?clear', desc: 'Clear messages', example: '?clear 50' },
        { cmd: '?clear bots', desc: 'Clear bot messages', example: '?clear bots 20' },
        { cmd: '?enlarge', desc: 'Enlarge emoji', example: '?enlarge :emoji:' },
        { cmd: '?snipe', desc: 'Show deleted messages', example: '?snipe' },
        { cmd: '?hide', desc: 'Hide channel', example: '?hide #channel' },
        { cmd: '?hideall', desc: 'Hide all channels', example: '?hideall' },
        { cmd: '?lock', desc: 'Lock channel', example: '?lock #general' },
        { cmd: '?topcheck', desc: 'View top check status', example: '?topcheck' },
        { cmd: '?topcheck enable', desc: 'Enable top check system', example: '?topcheck enable' },
        { cmd: '?topcheck disable', desc: 'Disable top check system', example: '?topcheck disable' }
      ]
    },
    fun: {
      title: 'Fun Commands',
      icon: Laugh,
      gradient: 'from-pink-500 to-rose-600',
      description: 'Entertainment commands and interactive features',
      subsections: [
        {
          name: 'Fun Commands',
          commands: [
            { cmd: '?ship', desc: 'Ship two users together', example: '?ship @user1 @user2' },
            { cmd: '?mydog <user>', desc: 'Show cute dog picture', example: '?mydog @user' },
            { cmd: '?translate', desc: 'Translate text to different language', example: '?translate hello spanish' },
            { cmd: '?howgay <user>', desc: 'Fun gay percentage calculator', example: '?howgay @user' },
            { cmd: '?lesbian <user>', desc: 'Fun lesbian percentage', example: '?lesbian @user' },
            { cmd: '?cute <user>', desc: 'Rate cuteness level', example: '?cute @user' },
            { cmd: '?intelligence <user>', desc: 'Intelligence rating', example: '?intelligence @user' },
            { cmd: '?horny <user>', desc: '18+ Fun horny meter', example: '?horny @user' },
            { cmd: '?gif <name>', desc: 'Search and send GIFs', example: '?gif funny cat' },
            { cmd: '?hug <user>', desc: 'Send virtual hug', example: '?hug @user' },
            { cmd: '?kiss <user>', desc: 'Send virtual kiss', example: '?kiss @user' },
            { cmd: '?pat <user>', desc: 'Pat someone gently', example: '?pat @user' },
            { cmd: '?cuddle <user>', desc: 'Cuddle with user', example: '?cuddle @user' },
            { cmd: '?slap <user>', desc: 'Playfully slap user', example: '?slap @user' },
            { cmd: '?tickle <user>', desc: 'Tickle user playfully', example: '?tickle @user' }
          ]
        },
        {
          name: '18+ Fun Commands',
          commands: [
            { cmd: '?spank <user>', desc: '18+ Spank command', example: '?spank @user' },
            { cmd: '?ngif <user>', desc: '18+ NSFW GIF command', example: '?ngif @user' }
          ]
        }
      ]
    },
    games: {
      title: 'Interactive Games',
      icon: GamepadIcon,
      gradient: 'from-green-500 to-emerald-600',
      description: 'Engaging multiplayer and single-player games',
      commands: [
        { cmd: '?chess', desc: 'Play chess with another user', example: '?chess @opponent' },
        { cmd: '?tic-tac-toe', desc: 'Play tic-tac-toe game', example: '?tic-tac-toe @player' },
        { cmd: '?country-guesser', desc: 'Guess the country game', example: '?country-guesser' },
        { cmd: '?rps', desc: 'Rock Paper Scissors', example: '?rps @player' },
        { cmd: '?lights-out', desc: 'Lights out puzzle game', example: '?lights-out' },
        { cmd: '?wordle', desc: 'Play Wordle word game', example: '?wordle' },
        { cmd: '?2048', desc: 'Play 2048 number game', example: '?2048' },
        { cmd: '?memory-game', desc: 'Memory matching game', example: '?memory-game' },
        { cmd: '?number-slider', desc: 'Number sliding puzzle', example: '?number-slider' },
        { cmd: '?connect-four', desc: 'Connect Four game', example: '?connect-four @player' },
        { cmd: '?slots', desc: 'Slot machine game', example: '?slots' }
      ]
    },
    ignore: {
      title: 'Ignore System',
      icon: Eye,
      gradient: 'from-gray-500 to-slate-600',
      description: 'Advanced ignore and bypass management system',
      subsections: [
        {
          name: 'Ignore Commands',
          commands: [
            { cmd: '?ignore', desc: 'Main ignore system menu', example: '?ignore' },
            { cmd: '?ignore command add', desc: 'Ignore specific command', example: '?ignore command add play' },
            { cmd: '?ignore command remove', desc: 'Remove command from ignore', example: '?ignore command remove play' },
            { cmd: '?ignore command show', desc: 'Show ignored commands', example: '?ignore command show' }
          ]
        },
        {
          name: 'Ignore Channel',
          commands: [
            { cmd: '?ignore channel add <channel>', desc: 'Ignore channel from bot', example: '?ignore channel add #spam' },
            { cmd: '?ignore channel remove', desc: 'Remove channel from ignore', example: '?ignore channel remove #general' },
            { cmd: '?ignore channel show', desc: 'Show ignored channels', example: '?ignore channel show' }
          ]
        },
        {
          name: 'Ignore User',
          commands: [
            { cmd: '?ignore user add <user>', desc: 'Ignore specific user', example: '?ignore user add @spammer' },
            { cmd: '?ignore user remove <user>', desc: 'Remove user from ignore', example: '?ignore user remove @user' },
            { cmd: '?ignore user show', desc: 'Show ignored users', example: '?ignore user show' }
          ]
        },
        {
          name: 'Ignore Bypass User',
          commands: [
            { cmd: '?ignore bypass add <user>', desc: 'Add ignore bypass for user', example: '?ignore bypass add @admin' },
            { cmd: '?ignore bypass show', desc: 'Show bypass users', example: '?ignore bypass show' },
            { cmd: '?ignore bypass remove <user>', desc: 'Remove bypass for user', example: '?ignore bypass remove @user' }
          ]
        }
      ]
    },
    server: {
      title: 'Server Management',
      icon: Server,
      gradient: 'from-teal-500 to-cyan-600',
      description: 'Advanced server setup and management tools',
      subsections: [
        {
          name: 'Setup/Custom Role Configuration System',
          commands: [
            { cmd: '?setup', desc: 'Custom Role Management - Create and manage server-specific role assignments', example: '?setup' },
            { cmd: '?setup create <name>', desc: 'Custom Setup with advanced role configuration and automated toggling', example: '?setup create VIPConfig' },
            { cmd: '?setup delete <name>', desc: 'Delete setup configuration', example: '?setup delete OldConfig' },
            { cmd: '?setup list', desc: 'List all setup configurations', example: '?setup list' },
            { cmd: '?setup staff', desc: 'Configure staff role with custom command creation and role requirement system', example: '?setup staff' },
            { cmd: '?setup girl', desc: 'Configure girl role setup with automated role toggling', example: '?setup girl' },
            { cmd: '?setup friend', desc: 'Configure friend role setup', example: '?setup friend' },
            { cmd: '?setup vip', desc: 'Configure VIP role setup', example: '?setup vip' },
            { cmd: '?setup guest', desc: 'Configure guest role setup', example: '?setup guest' },
            { cmd: '?setup config', desc: 'Main setup configuration', example: '?setup config' },
            { cmd: '?setup reset', desc: 'Reset all setup configurations', example: '?setup reset' },
            { cmd: '?staff', desc: 'Staff role management', example: '?staff @user' },
            { cmd: '?girl', desc: 'Girl role management', example: '?girl @user' },
            { cmd: '?friend', desc: 'Friend role management', example: '?friend @user' },
            { cmd: '?vip', desc: 'VIP role management', example: '?vip @user' },
            { cmd: '?guest', desc: 'Guest role management', example: '?guest @user' }
          ]
        },
        {
          name: 'Auto Role System',
          commands: [
            { cmd: '?autorole bots add', desc: 'Add auto role for bots', example: '?autorole bots add @BotRole' },
            { cmd: '?autorole bots remove', desc: 'Remove bot auto role', example: '?autorole bots remove @BotRole' },
            { cmd: '?autorole bots', desc: 'View bot auto roles', example: '?autorole bots' },
            { cmd: '?autorole config', desc: 'Configure auto role settings', example: '?autorole config' },
            { cmd: '?autorole humans add', desc: 'Add auto role for humans', example: '?autorole humans add @Member' },
            { cmd: '?autorole humans remove', desc: 'Remove human auto role', example: '?autorole humans remove @Member' },
            { cmd: '?autorole humans', desc: 'View human auto roles', example: '?autorole humans' },
            { cmd: '?autorole reset all', desc: 'Reset all auto roles', example: '?autorole reset all' },
            { cmd: '?autorole reset bots', desc: 'Reset bot auto roles', example: '?autorole reset bots' },
            { cmd: '?autorole reset humans', desc: 'Reset human auto roles', example: '?autorole reset humans' },
            { cmd: '?autorole', desc: 'View auto role configuration', example: '?autorole' }
          ]
        },
        {
          name: 'Auto Responder',
          commands: [
            { cmd: '?autoresponder', desc: 'View auto responder settings', example: '?autoresponder' },
            { cmd: '?autoresponder create', desc: 'Create new auto response', example: '?autoresponder create' },
            { cmd: '?autoresponder delete', desc: 'Delete auto response', example: '?autoresponder delete 1' },
            { cmd: '?autoresponder edit', desc: 'Edit existing auto response', example: '?autoresponder edit 1' },
            { cmd: '?autoresponder config', desc: 'Configure auto responder', example: '?autoresponder config' }
          ]
        },
        {
          name: 'Auto Reaction/React System',
          commands: [
            { cmd: '?react', desc: 'Automated Response Configuration - Create automatic reactions for specific triggers', example: '?react' },
            { cmd: '?react add', desc: 'Add auto react with custom word triggers and multiple emoji support', example: '?react add #general 👍' },
            { cmd: '?react remove', desc: 'Remove auto react and stop automated responses', example: '?react remove #general 👍' },
            { cmd: '?react list', desc: 'List all auto reacts with server-specific configurations', example: '?react list' },
            { cmd: '?react reset', desc: 'Reset all auto reacts and clear automated responses', example: '?react reset' }
          ]
        }
      ]
    },
    voice: {
      title: 'Voice Controls',
      icon: Headphones,
      gradient: 'from-orange-500 to-red-600',
      description: 'Advanced voice channel management and control',
      subsections: [
        {
          name: 'Voice Management',
          commands: [
            { cmd: '?voice', desc: 'Voice control panel', example: '?voice' },
            { cmd: '?voice kick', desc: 'Kick user from voice channel', example: '?voice kick @user' },
            { cmd: '?voice kickall', desc: 'Kick all users from voice', example: '?voice kickall' },
            { cmd: '?voice mute', desc: 'Server mute user in voice', example: '?voice mute @user' },
            { cmd: '?voice muteall', desc: 'Server mute all users', example: '?voice muteall' },
            { cmd: '?voice unmute', desc: 'Unmute user in voice', example: '?voice unmute @user' },
            { cmd: '?voice unmuteall', desc: 'Unmute all users', example: '?voice unmuteall' },
            { cmd: '?voice deafen', desc: 'Server deafen user', example: '?voice deafen @user' },
            { cmd: '?voice deafenall', desc: 'Deafen all users', example: '?voice deafenall' },
            { cmd: '?voice undeafen', desc: 'Undeafen user', example: '?voice undeafen @user' },
            { cmd: '?voice undeafenall', desc: 'Undeafen all users', example: '?voice undeafenall' },
            { cmd: '?voice move', desc: 'Move user to different channel', example: '?voice move @user #channel' },
            { cmd: '?voice moveall', desc: 'Move all users to channel', example: '?voice moveall #channel' },
            { cmd: '?voice pull', desc: 'Pull user to your channel', example: '?voice pull @user' },
            { cmd: '?voice pullall', desc: 'Pull all users to your channel', example: '?voice pullall' },
            { cmd: '?voice lock', desc: 'Lock voice channel', example: '?voice lock #channel' },
            { cmd: '?voice unlock', desc: 'Unlock voice channel', example: '?voice unlock #channel' },
            { cmd: '?voice private', desc: 'Make voice channel private', example: '?voice private #channel' },
            { cmd: '?voice unprivate', desc: 'Make voice channel public', example: '?voice unprivate #channel' }
          ]
        },
        {
          name: 'VC Auto Role',
          commands: [
            { cmd: '?vcrole add', desc: 'Add voice channel auto role', example: '?vcrole add #music @MusicListener' },
            { cmd: '?vcrole remove', desc: 'Remove voice channel auto role', example: '?vcrole remove #music @MusicListener' },
            { cmd: '?vcrole config', desc: 'Configure voice auto roles', example: '?vcrole config' }
          ]
        }
      ]
    },
    welcomer: {
      title: 'Welcomer System',
      icon: UserPlus,
      gradient: 'from-emerald-500 to-teal-600',
      description: 'Advanced welcome message system with customizable variables',
      commands: [
        { cmd: '?greet setup', desc: 'Setup welcome message system', example: '?greet setup' },
        { cmd: '?greet edit', desc: 'Edit welcome message', example: '?greet edit' },
        { cmd: '?greet reset', desc: 'Reset welcomer configuration', example: '?greet reset' },
        { cmd: '?greet channel', desc: 'Set welcome channel', example: '?greet channel #welcome' },
        { cmd: '?greet test', desc: 'Test welcome message', example: '?greet test' },
        { cmd: '?greet config', desc: 'Configure welcome settings', example: '?greet config' },
        { cmd: '?greet autodelete <time>', desc: 'Set how long welcome messages remain before deletion', example: '?greet autodelete 30s' },
        { cmd: '?greet embed', desc: 'Open the welcome embed editor', example: '?greet embed' },
        { cmd: '?greet embed save <name>', desc: 'Save the current welcome embed as a reusable template', example: '?greet embed save welcome-default' },
        { cmd: '?greet embed edit <name>', desc: 'Edit a saved welcome embed template', example: '?greet embed edit welcome-default' },
        { cmd: '?greet embed use <name>', desc: 'Use a saved embed template for welcome messages', example: '?greet embed use welcome-default' },
        { cmd: '?greet embed list', desc: 'List saved welcome embed templates', example: '?greet embed list' },
        { cmd: '?greet embed delete <name>', desc: 'Delete a saved welcome embed template', example: '?greet embed delete welcome-default' },
        { cmd: '?greet embed preview <name>', desc: 'Preview a saved welcome embed template', example: '?greet embed preview welcome-default' }
      ],
      variables: [
        { var: '{user}', desc: 'Mentions the user (e.g., @UserName)' },
        { var: '{user_avatar}', desc: 'The user\'s avatar URL' },
        { var: '{user_name}', desc: 'The user\'s username' },
        { var: '{user_id}', desc: 'The user\'s ID number' },
        { var: '{user_nick}', desc: 'The user\'s nickname in the server' },
        { var: '{user_joindate}', desc: 'The user\'s join date in the server' },
        { var: '{user_createdate}', desc: 'The user\'s account creation date' },
        { var: '{server_name}', desc: 'The server\'s name' },
        { var: '{server_id}', desc: 'The server\'s ID number' },
        { var: '{server_membercount}', desc: 'The server\'s total member count' },
        { var: '{server_icon}', desc: 'The server\'s icon URL' }
      ]
    },
    giveaway: {
      title: 'Giveaway System',
      icon: Gift,
      gradient: 'from-yellow-500 to-orange-600',
      description: 'Professional giveaway management system',
      commands: [
        { cmd: '/gstart', desc: 'Start a new giveaway (Slash Command)', example: '/gstart' },
        { cmd: '?gstart <time> <winner> <prize>', desc: 'Start giveaway with parameters', example: '?gstart 1h 1 Discord Nitro' },
        { cmd: '?gend <giveaway id>', desc: 'End specific giveaway early', example: '?gend 123456' },
        { cmd: '?greroll <giveaway id>', desc: 'Reroll giveaway winner', example: '?greroll 123456' }
      ]
    }
  };

  // Helper function to check if category has commands
  const hasCommands = (category: Category | undefined): category is CategoryWithCommands | CategoryWithVariables => {
    return category != null && 'commands' in category;
  };

  // Helper function to check if category has subsections
  const hasSubsections = (category: Category | undefined): category is CategoryWithSubsections => {
    return category != null && 'subsections' in category;
  };

  // Helper function to check if category has variables
  const hasVariables = (category: Category | undefined): category is CategoryWithVariables => {
    return category != null && 'variables' in category;
  };

  // Get all commands for search suggestions
  const getAllCommands = () => {
    const allCommands: Array<{cmd: string, desc: string, example: string, category: string, categoryTitle: string}> = [];
    
    Object.entries(commandCategories).forEach(([key, category]) => {
      if (hasSubsections(category)) {
        category.subsections.forEach(subsection => {
          subsection.commands.forEach(cmd => {
            allCommands.push({
              ...cmd,
              category: key,
              categoryTitle: category.title
            });
          });
        });
      } else if (hasCommands(category)) {
        category.commands.forEach(cmd => {
          allCommands.push({
            ...cmd,
            category: key,
            categoryTitle: category.title
          });
        });
      }
    });
    
    return allCommands;
  };

  // Search suggestions
  const getSearchSuggestions = () => {
    if (!searchTerm || searchTerm.length < 2) return [];
    
    const allCommands = getAllCommands();
    const searchLower = searchTerm.toLowerCase();
    
    return allCommands
      .filter(cmd => 
        cmd.cmd.toLowerCase().includes(searchLower) ||
        cmd.desc.toLowerCase().includes(searchLower) ||
        cmd.example.toLowerCase().includes(searchLower) ||
        cmd.categoryTitle.toLowerCase().includes(searchLower)
      )
      .slice(0, 8); // Limit to 8 suggestions
  };

  const suggestions = getSearchSuggestions();

  // Enhanced search with better filtering
  const filteredCommands = searchTerm
    ? Object.entries(commandCategories).reduce((acc, [key, category]) => {
        const searchLower = searchTerm.toLowerCase();
        const filteredCategory = { ...category };
        let hasMatches = false;
        
        // Check if category title matches
        if (category.title.toLowerCase().includes(searchLower)) {
          hasMatches = true;
        }
        
        if (hasCommands(category)) {
          const commands = category.commands.filter(cmd =>
            cmd.cmd.toLowerCase().includes(searchLower) ||
            cmd.desc.toLowerCase().includes(searchLower) ||
            cmd.example.toLowerCase().includes(searchLower)
          );
          if (commands.length > 0 || hasMatches) {
            (filteredCategory as CategoryWithCommands).commands = hasMatches ? category.commands : commands;
            acc[key] = filteredCategory;
          }
        }
        
        if (hasSubsections(category)) {
          const subsections = category.subsections.map(subsection => ({
            ...subsection,
            commands: subsection.commands.filter(cmd =>
              cmd.cmd.toLowerCase().includes(searchLower) ||
              cmd.desc.toLowerCase().includes(searchLower) ||
              cmd.example.toLowerCase().includes(searchLower) ||
              subsection.name.toLowerCase().includes(searchLower)
            )
          })).filter(subsection => subsection.commands.length > 0 || hasMatches);
          
          if (subsections.length > 0 || hasMatches) {
            (filteredCategory as CategoryWithSubsections).subsections = hasMatches ? category.subsections : subsections;
            acc[key] = filteredCategory;
          }
        }
        
        return acc;
      }, {} as typeof commandCategories)
    : commandCategories;

  // Highlight search terms in text
  const highlightSearchTerm = (text: string, searchTerm: string) => {
    if (!searchTerm) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <span key={index} className="bg-branding-red/30 text-branding-red px-1 rounded">
          {part}
        </span>
      ) : part
    );
  };

  // Generate dynamic SEO metadata based on active section
  const getCurrentSectionMeta = () => {
    const currentSection = sections.find(s => s.id === activeSection);
    const baseUrl = 'https://braversbot.vercel.app';
    
    if (!currentSection) {
      return {
        title: 'Bravers Bot Documentation - Complete Command Guide',
        description: 'Comprehensive documentation for Bravers Discord Bot. Learn all commands including music, security, moderation, games, and more.',
        keywords: 'bravers bot, discord bot commands, bot documentation, discord bot tutorial',
        url: `${baseUrl}/docs`,
        structuredData: null
      };
    }

    const categoryData = commandCategories[activeSection];
    const commandCount = hasCommands(categoryData) 
      ? categoryData.commands.length 
      : hasSubsections(categoryData) 
        ? categoryData.subsections.reduce((acc, sub) => acc + sub.commands.length, 0)
        : 0;

    return {
      title: `${currentSection.title} - Bravers Bot Commands | Best Discord Bot 2026`,
      description: `Complete ${currentSection.title.toLowerCase()} guide for Bravers Discord Bot. ${categoryData?.description || ''} Explore ${commandCount}+ powerful commands.`,
      keywords: `${currentSection.seoKeywords}, bravers bot, discord bot, ${currentSection.title.toLowerCase()}`,
      url: `${baseUrl}/docs#${activeSection}`,
      structuredData: {
        "@context": "https://schema.org",
        "@type": "TechArticle",
        "headline": `${currentSection.title} - Bravers Discord Bot`,
        "description": categoryData?.description || `Learn about ${currentSection.title} in Bravers Bot`,
        "author": {
          "@type": "Organization",
          "name": "Bravers Bot"
        },
        "publisher": {
          "@type": "Organization",
          "name": "Bravers Bot",
          "logo": {
            "@type": "ImageObject",
            "url": `${baseUrl}/bravers-logo.png`
          }
        },
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": `${baseUrl}/docs#${activeSection}`
        },
        "articleSection": "Discord Bot Documentation",
        "keywords": currentSection.seoKeywords,
        "inLanguage": "en-US"
      }
    };
  };

  const seoMeta = getCurrentSectionMeta();

  return (
    <div className="min-h-screen bg-branding-darker relative overflow-hidden text-white">
      <Helmet>
        <title>{seoMeta.title}</title>
        <meta name="description" content={seoMeta.description} />
        <meta name="keywords" content={seoMeta.keywords} />
        <meta property="og:title" content={seoMeta.title} />
        <meta property="og:description" content={seoMeta.description} />
        <meta property="og:url" content={seoMeta.url} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://braversbot.vercel.app/social-card.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoMeta.title} />
        <meta name="twitter:description" content={seoMeta.description} />
        <meta name="twitter:image" content="https://braversbot.vercel.app/social-card.png" />
        <link rel="canonical" href={seoMeta.url} />
        {seoMeta.structuredData && (
          <script type="application/ld+json">
            {JSON.stringify(seoMeta.structuredData)}
          </script>
        )}
      </Helmet>

      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'linear-gradient(rgba(153,51,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(153,51,255,0.08) 1px, transparent 1px)', backgroundSize: '42px 42px' }} />
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-branding-purple/15 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-branding-red/10 blur-3xl" />
      </div>

      <Navbar />

      <div className="relative z-10 pb-8 pt-16 sm:pt-20 lg:pt-24 lg:pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center sm:mb-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-branding-red/30 bg-branding-red/10 px-3 py-1.5 shadow-[0_0_40px_rgba(255,0,51,0.15)]">
              <BookOpen className="h-4 w-4 text-branding-red" />
              <Badge className="border-0 bg-transparent px-0 py-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-branding-purple">
                Documentation
              </Badge>
            </div>
            <h1 className="mb-3 text-3xl font-black tracking-tight text-white md:text-5xl">
              <span className="text-branding-red">Command</span>{' '}
              <span className="text-branding-purple">Arsenal</span>
            </h1>
            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-gray-300 md:text-base">
              Master every aspect of Bravers with our comprehensive command documentation.
            </p>
          </div>

          <div className="mx-auto mb-6 max-w-lg">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search commands..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowSuggestions(e.target.value.length >= 2);
                }}
                onFocus={() => setShowSuggestions(searchTerm.length >= 2)}
                className="w-full rounded-2xl border border-branding-purple/30 bg-branding-dark/60 py-3 pl-10 pr-4 text-sm text-white placeholder:text-gray-500 focus:border-branding-purple/70 focus:outline-none focus:ring-2 focus:ring-branding-purple/20"
              />
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-1/2 z-50 mt-2 w-[min(32rem,calc(100%-2rem))] -translate-x-1/2 rounded-2xl border border-branding-purple/20 bg-branding-dark/95 p-2 shadow-2xl backdrop-blur-xl">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    onClick={() => scrollToCommand(suggestion.category, suggestion.cmd)}
                    className="cursor-pointer rounded-xl border-b border-white/5 p-2.5 transition-colors hover:bg-branding-purple/10 last:border-b-0"
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <code className="font-mono text-xs text-branding-red">{highlightSearchTerm(suggestion.cmd, searchTerm)}</code>
                      <Badge className="border-0 bg-branding-purple/15 px-1.5 py-0.5 text-[10px] text-branding-purple">
                        {suggestion.categoryTitle}
                      </Badge>
                    </div>
                    <p className="text-[10px] text-gray-400">{highlightSearchTerm(suggestion.desc, searchTerm)}</p>
                  </div>
                ))}
              </div>
            )}

            {searchTerm && (
              <div className="mt-2 text-center text-[10px] text-gray-400">
                Found {Object.keys(filteredCommands).length} categories matching "{searchTerm}"
              </div>
            )}
          </div>

          <div className="mx-auto mb-6 grid max-w-xl grid-cols-4 gap-2 sm:gap-3">
            {[
              { label: 'Commands', value: '200+', icon: Terminal },
              { label: 'Categories', value: '13', icon: Database },
              { label: 'Response', value: '<50ms', icon: Zap },
              { label: 'Uptime', value: '99.99%', icon: Server }
            ].map((stat, index) => (
              <div key={index} className="rounded-2xl border border-white/10 bg-white/[0.02] p-2 text-center shadow-[0_20px_40px_-25px_rgba(0,0,0,0.7)]">
                <stat.icon className="mx-auto mb-1 h-3.5 w-3.5 text-branding-red" />
                <div className="text-xs font-bold text-white">{stat.value}</div>
                <div className="text-[9px] text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="mb-6 flex justify-center gap-2">
            <Button onClick={() => scrollToSection('getting-started')} className="bg-gradient-to-r from-branding-red to-branding-purple px-4 py-2 text-xs font-medium text-white md:text-sm">
              <Play className="mr-1.5 h-3.5 w-3.5" />Quick Start
            </Button>
            <Button onClick={() => scrollToSection('security')} variant="outline" className="border-branding-purple/40 bg-branding-dark/50 px-4 py-2 text-xs font-medium text-white md:text-sm">
              <Database className="mr-1.5 h-3.5 w-3.5" />Commands
            </Button>
          </div>

          <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6">
            <aside className="order-2 lg:order-1">
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.75)] lg:sticky lg:top-20">
                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-white">
                  <Terminal className="h-3.5 w-3.5 text-branding-red" />Navigation
                </h3>
                <nav className="space-y-1" aria-label="Documentation sections">
                  {sections.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(section.id);
                      }}
                      className={`flex w-full items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[11px] transition-colors ${
                        activeSection === section.id
                          ? 'border-branding-red/30 bg-gradient-to-r from-branding-red/15 to-branding-purple/15 text-white'
                          : 'border-transparent text-gray-400 hover:border-white/10 hover:bg-white/[0.02] hover:text-white'
                      }`}
                    >
                      <section.icon className={`h-3.5 w-3.5 ${activeSection === section.id ? 'text-branding-red' : 'text-gray-400'}`} />
                      <span className="truncate">{section.title}</span>
                    </a>
                  ))}
                </nav>
              </div>
            </aside>

            <main className="order-1 space-y-4 lg:order-2">
              <section id="getting-started" ref={el => sectionRefs.current['getting-started'] = el} className="rounded-3xl border border-branding-red/25 bg-gradient-to-br from-white/[0.04] to-branding-darker p-4 shadow-[0_25px_45px_-20px_rgba(0,0,0,0.7)] md:p-5">
                <div className="mb-4 flex items-start gap-3">
                  <div className="rounded-xl border border-branding-red/25 bg-branding-red/10 p-2">
                    <Zap className="h-4 w-4 text-branding-red" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white sm:text-2xl">Quick Integration</h2>
                    <p className="text-sm text-gray-400">Deploy enterprise-grade security in under 60 seconds.</p>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  {setupSteps.map((step, index) => (
                    <div key={step.title} className={`rounded-2xl border border-white/10 bg-gradient-to-br ${step.accent} p-4`}>
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-branding-purple">Step {index + 1}</span>
                        {step.tip && (
                          <div className="group relative inline-flex">
                            <button
                              type="button"
                              className="flex h-6 w-6 items-center justify-center rounded-full border border-branding-purple/30 bg-branding-dark/60 text-branding-purple transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-branding-purple/40"
                              aria-label={step.tip}
                              title={step.tip}
                            >
                              <Info className="h-3.5 w-3.5" />
                            </button>
                            <div className="pointer-events-none absolute right-0 top-full z-20 mt-2 w-64 rounded-2xl border border-branding-purple/20 bg-branding-dark/95 p-3 opacity-0 shadow-2xl transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 -translate-y-1">
                              <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-branding-red">
                                <span className="h-2 w-2 rounded-full bg-branding-red" /> Role priority
                              </div>
                              <div className="space-y-2">
                                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2">
                                  <div className="flex items-center justify-between text-[10px] text-gray-300">
                                    <span>Owner</span>
                                    <span>Top</span>
                                  </div>
                                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                                    <div className="h-full w-4/5 animate-pulse rounded-full bg-gradient-to-r from-branding-red to-branding-purple" />
                                  </div>
                                </div>
                                <div className="rounded-xl border border-branding-purple/20 bg-branding-purple/10 p-2">
                                  <div className="flex items-center justify-between text-[10px] text-white">
                                    <span>Bravers</span>
                                    <span>Above all</span>
                                  </div>
                                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                                    <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" />
                                  </div>
                                </div>
                                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2">
                                  <div className="flex items-center justify-between text-[10px] text-gray-300">
                                    <span>Moderators</span>
                                    <span>Below</span>
                                  </div>
                                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                                    <div className="h-full w-3/5 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      <h3 className="mb-2 text-base font-semibold text-white">{step.title}</h3>
                      <p className="mb-3 text-sm leading-relaxed text-gray-300">{step.description}</p>

                      {step.code ? (
                        <div className="overflow-x-auto rounded-xl border border-branding-purple/20 bg-branding-dark/70 p-3 font-mono text-[11px] text-branding-purple md:text-xs">
                          {step.code}
                        </div>
                      ) : (
                        <div className="flex items-center justify-between rounded-xl border border-branding-purple/20 bg-branding-dark/70 px-3 py-2 text-[11px] font-medium text-branding-purple md:text-xs">
                          {step.action}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {Object.entries(filteredCommands).map(([key, category]) => (
                <section key={key} id={key} ref={el => sectionRefs.current[key] = el} className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.04] to-branding-darker p-4 shadow-[0_25px_45px_-20px_rgba(0,0,0,0.7)] md:p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl border border-branding-purple/25 bg-branding-purple/10 p-2">
                        {React.createElement((category as any).icon, { className: 'h-4 w-4 text-branding-purple' })}
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-white md:text-xl">{(category as any).title}</h2>
                        <p className="text-xs text-gray-400">{(category as any).description}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCategory(key)}
                      className="rounded-full border border-white/10 bg-white/[0.02] p-2 text-gray-300 transition-colors hover:border-branding-purple/40 hover:text-white"
                      aria-label={expandedCategories.includes(key) ? `Collapse ${category.title}` : `Expand ${category.title}`}
                    >
                      {expandedCategories.includes(key) ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>

                  {expandedCategories.includes(key) && (
                    <div className="space-y-4">
                      {key === 'music' && (
                        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3">
                          <div className="flex items-start gap-3">
                            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2">
                              <Music className="h-4 w-4 text-amber-400" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-amber-200">Music is temporarily disabled</p>
                              <p className="text-sm text-amber-100/80">The music system is currently under maintenance and will return soon with improved stability.</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {'commands' in category && Array.isArray(category.commands) && category.commands.length > 0 && (
                        <div className="space-y-3">
                          {category.commands.map((cmd) => (
                            <div key={cmd.cmd} className="rounded-2xl border border-white/10 bg-branding-darker/50 p-3">
                              <div className="mb-2 flex items-center justify-between gap-3">
                                <code className="break-all font-mono text-xs font-semibold text-branding-red md:text-sm">{cmd.cmd}</code>
                                <button onClick={() => copyToClipboard(cmd.example, `${key}-${cmd.cmd}`)} className="rounded-lg border border-white/10 bg-white/[0.02] p-1.5 text-gray-300 transition-colors hover:border-branding-purple/30 hover:text-white">
                                  {copiedCode === `${key}-${cmd.cmd}` ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                                </button>
                              </div>
                              <p className="mb-2 text-sm text-gray-300">{cmd.desc}</p>
                              <div className="rounded-xl border border-branding-purple/20 bg-branding-purple/5 p-2 font-mono text-[10px] text-branding-purple md:text-xs">
                                {cmd.example}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {'variables' in category && Array.isArray(category.variables) && category.variables.length > 0 && (
                        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3">
                          <div className="mb-3 flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-emerald-400" />
                            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-emerald-300">Welcome Variables</h3>
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {category.variables.map((variable) => (
                              <div key={variable.var} className="rounded-xl border border-white/10 bg-branding-dark/60 p-3">
                                <code className="mb-1 block font-mono text-[11px] font-semibold text-branding-red">{variable.var}</code>
                                <p className="text-xs leading-relaxed text-gray-300">{variable.desc}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {'subsections' in category && Array.isArray(category.subsections) && category.subsections.length > 0 && (
                        <div className="space-y-3">
                          {category.subsections.map((subsection) => (
                            <div key={subsection.name} className="rounded-2xl border border-white/10 bg-branding-darker/50 p-3">
                              <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-branding-purple">{subsection.name}</h3>
                              <div className="space-y-3">
                                {subsection.commands.map((cmd) => (
                                  <div key={`${subsection.name}-${cmd.cmd}`} className="rounded-xl border border-white/10 bg-branding-dark/60 p-3">
                                    <div className="mb-2 flex items-center justify-between gap-3">
                                      <code className="break-all font-mono text-xs font-semibold text-branding-red md:text-sm">{cmd.cmd}</code>
                                      <button onClick={() => copyToClipboard(cmd.example, `${key}-${subsection.name}-${cmd.cmd}`)} className="rounded-lg border border-white/10 bg-white/[0.02] p-1.5 text-gray-300 transition-colors hover:border-branding-purple/30 hover:text-white">
                                        {copiedCode === `${key}-${subsection.name}-${cmd.cmd}` ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                                      </button>
                                    </div>
                                    <p className="mb-2 text-sm text-gray-300">{cmd.desc}</p>
                                    <div className="rounded-xl border border-branding-purple/20 bg-branding-purple/5 p-2 font-mono text-[10px] text-branding-purple md:text-xs">
                                      {cmd.example}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </section>
              ))}
            </main>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Docs;
