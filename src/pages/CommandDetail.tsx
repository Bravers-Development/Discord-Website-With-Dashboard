
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Shield, Copy, CheckCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

// Comprehensive command data structure
const commandsData = {
  // Security Commands
  'antinuke': {
    name: '?antinuke',
    category: 'Security',
    description: 'View and manage antinuke protection settings for your server',
    usage: '?antinuke [enable|disable]',
    examples: [
      '?antinuke - View current antinuke settings',
      '?antinuke enable - Enable antinuke protection',
      '?antinuke disable - Disable antinuke protection'
    ],
    permissions: ['Administrator'],
    cooldown: '5 seconds',
    details: 'The antinuke system provides automated protection against malicious administrative actions. When enabled, it monitors for suspicious activities like mass deletions, bans, or role modifications and automatically takes protective measures.',
    features: [
      'Auto-ban suspicious admin activities',
      'Whitelist protection system', 
      'Real-time security monitoring',
      'Instant threat neutralization'
    ]
  },
  'whitelist': {
    name: '?whitelist',
    category: 'Security',
    description: 'Manage trusted users who bypass antinuke restrictions',
    usage: '?whitelist [@user|reset|show]',
    examples: [
      '?whitelist @user - Add user to whitelist',
      '?whitelist reset - Reset entire whitelist',
      '?whitelisted - View whitelisted users'
    ],
    permissions: ['Administrator'],
    cooldown: '3 seconds',
    details: 'Whitelisted users are trusted members who can perform administrative actions without triggering antinuke protection. Use this carefully as whitelisted users bypass all security measures.',
    features: [
      'Bypass antinuke protection',
      'Trusted user management',
      'Bulk whitelist operations'
    ]
  },
  'lockdown': {
    name: '?lockdown',
    category: 'Security',
    description: 'Lock down the server to prevent all member activities',
    usage: '?lockdown [on|off] [reason]',
    examples: [
      '?lockdown on Emergency situation - Enable lockdown with reason',
      '?lockdown off - Disable lockdown mode',
      '?lockdown - Check current lockdown status'
    ],
    permissions: ['Administrator'],
    cooldown: '10 seconds',
    details: 'Lockdown mode restricts all member activities including sending messages, joining voice channels, and creating invites. Only administrators can perform actions during lockdown.',
    features: [
      'Complete server activity restriction',
      'Emergency protection mode',
      'Administrator-only actions',
      'Automatic security logging'
    ]
  },
  'backup': {
    name: '?backup',
    category: 'Security',
    description: 'Create and manage server backups for security purposes',
    usage: '?backup [create|restore|list] [backup_id]',
    examples: [
      '?backup create - Create a new server backup',
      '?backup list - View all available backups',
      '?backup restore backup_123 - Restore from specific backup'
    ],
    permissions: ['Administrator'],
    cooldown: '30 seconds',
    details: 'Server backup system allows you to save your server configuration, roles, channels, and settings. Essential for disaster recovery and security incidents.',
    features: [
      'Complete server configuration backup',
      'Role and permission preservation',
      'Channel structure backup',
      'One-click restoration'
    ]
  },

  // Moderation Commands
  'ban': {
    name: '?ban',
    category: 'Moderation',
    description: 'Ban a user from the server permanently',
    usage: '?ban <user> [reason] [delete_days]',
    examples: [
      '?ban @user Spamming - Ban user with reason',
      '?ban 123456789 Breaking rules 7 - Ban by ID and delete 7 days of messages',
      '?ban @user - Ban without specific reason'
    ],
    permissions: ['Ban Members'],
    cooldown: '2 seconds',
    details: 'Permanently removes a user from the server. The user will not be able to rejoin unless unbanned. Optionally delete their recent messages up to 7 days.',
    features: [
      'Permanent server removal',
      'Optional message deletion (1-7 days)',
      'Reason tracking and logging',
      'Audit log integration'
    ]
  },
  'kick': {
    name: '?kick',
    category: 'Moderation',
    description: 'Remove a user from the server temporarily',
    usage: '?kick <user> [reason]',
    examples: [
      '?kick @user Being disruptive - Kick with reason',
      '?kick 123456789 - Kick by user ID',
      '?kick @user Warning for behavior - Kick with detailed reason'
    ],
    permissions: ['Kick Members'],
    cooldown: '2 seconds',
    details: 'Removes a user from the server but allows them to rejoin with a new invite. Less severe than banning and useful for temporary discipline.',
    features: [
      'Temporary removal from server',
      'User can rejoin with invite',
      'Reason logging',
      'Moderation log integration'
    ]
  },
  'mute': {
    name: '?mute',
    category: 'Moderation',
    description: 'Temporarily restrict a user from sending messages',
    usage: '?mute <user> [duration] [reason]',
    examples: [
      '?mute @user 1h Spamming - Mute for 1 hour',
      '?mute @user 30m - Mute for 30 minutes',
      '?mute @user Inappropriate behavior - Mute indefinitely'
    ],
    permissions: ['Manage Messages'],
    cooldown: '1 second',
    details: 'Prevents a user from sending messages, reacting, or speaking in voice channels. Duration can be specified or set indefinitely until manually unmuted.',
    features: [
      'Text and voice restriction',
      'Flexible duration settings',
      'Automatic unmute timing',
      'Bypass prevention system'
    ]
  },
  'unmute': {
    name: '?unmute',
    category: 'Moderation',
    description: 'Remove mute restrictions from a user',
    usage: '?unmute <user> [reason]',
    examples: [
      '?unmute @user Appeal accepted - Unmute with reason',
      '?unmute 123456789 - Unmute by user ID',
      '?unmute @user - Remove mute without reason'
    ],
    permissions: ['Manage Messages'],
    cooldown: '1 second',
    details: 'Removes all mute restrictions from a user, allowing them to send messages and speak in voice channels again.',
    features: [
      'Complete restriction removal',
      'Text and voice restoration',
      'Reason logging',
      'Instant effect'
    ]
  },
  'warn': {
    name: '?warn',
    category: 'Moderation',
    description: 'Issue a formal warning to a user',
    usage: '?warn <user> <reason>',
    examples: [
      '?warn @user Please follow the rules - General warning',
      '?warn @user Inappropriate language in chat - Specific warning',
      '?warn 123456789 Multiple rule violations - Warning by ID'
    ],
    permissions: ['Manage Messages'],
    cooldown: '1 second',
    details: 'Issues a formal warning to a user that gets logged in their moderation history. Warnings can accumulate and trigger automated actions.',
    features: [
      'Permanent warning record',
      'Moderation history tracking',
      'Automated escalation support',
      'Appeal system integration'
    ]
  },
  'warnings': {
    name: '?warnings',
    category: 'Moderation',
    description: 'View warning history for a user',
    usage: '?warnings <user>',
    examples: [
      '?warnings @user - View all warnings for user',
      '?warnings 123456789 - View warnings by user ID',
      '?warnings @user recent - View recent warnings only'
    ],
    permissions: ['Manage Messages'],
    cooldown: '1 second',
    details: 'Displays complete warning history for a user including dates, reasons, and issuing moderators. Essential for tracking user behavior patterns.',
    features: [
      'Complete warning history',
      'Moderator tracking',
      'Date and time logging',
      'Export functionality'
    ]
  },
  'clear': {
    name: '?clear',
    category: 'Moderation',
    description: 'Delete multiple messages at once',
    usage: '?clear <amount> [@user]',
    examples: [
      '?clear 50 - Delete last 50 messages',
      '?clear 20 @user - Delete last 20 messages from specific user',
      '?clear 100 - Bulk delete 100 messages'
    ],
    permissions: ['Manage Messages'],
    cooldown: '3 seconds',
    details: 'Bulk delete messages from a channel. Can target all messages or filter by specific user. Limited to messages newer than 14 days due to Discord restrictions.',
    features: [
      'Bulk message deletion',
      'User-specific filtering',
      'Confirmation prompts',
      'Deletion logging'
    ]
  },

  // Management Commands
  'role': {
    name: '?role',
    category: 'Management',
    description: 'Manage user roles on the server',
    usage: '?role <add|remove> <user> <role>',
    examples: [
      '?role add @user Member - Add role to user',
      '?role remove @user VIP - Remove role from user',
      '?role add 123456789 Moderator - Add role by user ID'
    ],
    permissions: ['Manage Roles'],
    cooldown: '2 seconds',
    details: 'Add or remove roles from users. The bot can only manage roles that are lower than its highest role in the hierarchy.',
    features: [
      'Role assignment and removal',
      'Hierarchy respect',
      'Bulk role operations',
      'Permission validation'
    ]
  },
  'nick': {
    name: '?nick',
    category: 'Management',
    description: 'Change a user\'s nickname on the server',
    usage: '?nick <user> [new_nickname]',
    examples: [
      '?nick @user NewName - Set new nickname',
      '?nick @user - Remove nickname (reset to username)',
      '?nick 123456789 CoolName - Set nickname by user ID'
    ],
    permissions: ['Manage Nicknames'],
    cooldown: '2 seconds',
    details: 'Change or reset user nicknames. Leave nickname empty to reset to their original username. Cannot change nicknames of users with higher roles.',
    features: [
      'Nickname assignment',
      'Nickname removal/reset',
      'Hierarchy validation',
      'Change logging'
    ]
  },
  'slowmode': {
    name: '?slowmode',
    category: 'Management',
    description: 'Set slowmode delay for a channel',
    usage: '?slowmode <seconds> [channel]',
    examples: [
      '?slowmode 10 - Set 10 second slowmode in current channel',
      '?slowmode 0 - Disable slowmode',
      '?slowmode 30 #general - Set slowmode in specific channel'
    ],
    permissions: ['Manage Channels'],
    cooldown: '3 seconds',
    details: 'Control how frequently users can send messages in a channel. Useful for reducing spam and encouraging thoughtful discussion.',
    features: [
      'Flexible timing (0-21600 seconds)',
      'Channel-specific settings',
      'Moderator bypass',
      'Visual rate limiting'
    ]
  },
  'lock': {
    name: '?lock',
    category: 'Management',
    description: 'Lock a channel to prevent members from sending messages',
    usage: '?lock [channel] [reason]',
    examples: [
      '?lock - Lock current channel',
      '?lock #general Emergency - Lock specific channel with reason',
      '?lock Maintenance mode - Lock with reason'
    ],
    permissions: ['Manage Channels'],
    cooldown: '2 seconds',
    details: 'Prevents regular members from sending messages in a channel while allowing moderators to continue. Useful during emergencies or maintenance.',
    features: [
      'Member message restriction',
      'Moderator exemption',
      'Reason logging',
      'Quick emergency response'
    ]
  },
  'unlock': {
    name: '?unlock',
    category: 'Management',
    description: 'Unlock a previously locked channel',
    usage: '?unlock [channel] [reason]',
    examples: [
      '?unlock - Unlock current channel',
      '?unlock #general Issue resolved - Unlock with reason',
      '?unlock Emergency over - Unlock current channel'
    ],
    permissions: ['Manage Channels'],
    cooldown: '2 seconds',
    details: 'Restores normal message permissions to a previously locked channel, allowing all members to send messages again.',
    features: [
      'Permission restoration',
      'Reason logging',
      'Instant effect',
      'Notification system'
    ]
  },

  // Music Commands
  'play': {
    name: '?play',
    category: 'Music',
    description: 'Play a song in your voice channel',
    usage: '?play <song name/URL>',
    examples: [
      '?play Never Gonna Give You Up - Play by song name',
      '?play https://youtube.com/watch?v=... - Play from URL',
      '?play spotify:track:... - Play from Spotify'
    ],
    permissions: ['Connect', 'Speak'],
    cooldown: '1 second',
    details: 'Plays music from various sources including YouTube, Spotify, SoundCloud, and more. The bot must be in a voice channel to play music.',
    features: [
      'Multiple music sources (YouTube, Spotify, SoundCloud)',
      'High quality audio streaming',
      'Queue management system',
      'Search functionality'
    ]
  },
  'skip': {
    name: '?skip',
    category: 'Music',
    description: 'Skip the currently playing song',
    usage: '?skip [amount]',
    examples: [
      '?skip - Skip current song',
      '?skip 3 - Skip next 3 songs',
      '?skip all - Skip to end of queue'
    ],
    permissions: ['Connect'],
    cooldown: '1 second',
    details: 'Skip the current song or multiple songs in the queue. Useful when you want to move to the next track quickly.',
    features: [
      'Single song skip',
      'Multiple song skip',
      'Queue manipulation',
      'Vote skip system'
    ]
  },
  'queue': {
    name: '?queue',
    category: 'Music',
    description: 'View the current music queue',
    usage: '?queue [page]',
    examples: [
      '?queue - View current queue',
      '?queue 2 - View page 2 of queue',
      '?queue clear - Clear entire queue'
    ],
    permissions: ['Connect'],
    cooldown: '1 second',
    details: 'Display all songs currently in the music queue with their position, duration, and who added them. Navigate through pages for large queues.',
    features: [
      'Paginated queue display',
      'Song information details',
      'User attribution',
      'Queue management tools'
    ]
  },
  'volume': {
    name: '?volume',
    category: 'Music',
    description: 'Adjust the music player volume',
    usage: '?volume <0-100>',
    examples: [
      '?volume 50 - Set volume to 50%',
      '?volume 100 - Set maximum volume',
      '?volume 0 - Mute the music'
    ],
    permissions: ['Connect'],
    cooldown: '1 second',
    details: 'Control the playback volume of the music bot. Volume ranges from 0 (muted) to 100 (maximum). Changes apply immediately.',
    features: [
      'Real-time volume adjustment',
      '0-100% range control',
      'Instant effect',
      'Volume memory'
    ]
  },
  'stop': {
    name: '?stop',
    category: 'Music',
    description: 'Stop music playback and clear the queue',
    usage: '?stop',
    examples: [
      '?stop - Stop music and clear queue',
      '?stop force - Force stop even if others are listening'
    ],
    permissions: ['Connect'],
    cooldown: '2 seconds',
    details: 'Completely stops music playback and clears the entire queue. The bot will leave the voice channel after stopping.',
    features: [
      'Complete playback stop',
      'Queue clearing',
      'Voice channel disconnect',
      'Force stop option'
    ]
  },
  'pause': {
    name: '?pause',
    category: 'Music',
    description: 'Pause the currently playing song',
    usage: '?pause',
    examples: [
      '?pause - Pause current song'
    ],
    permissions: ['Connect'],
    cooldown: '1 second',
    details: 'Temporarily pause the current song. Use the resume command to continue playback from where it was paused.',
    features: [
      'Temporary playback pause',
      'Resume functionality',
      'Position preservation',
      'Quick control'
    ]
  },
  'resume': {
    name: '?resume',
    category: 'Music',
    description: 'Resume a paused song',
    usage: '?resume',
    examples: [
      '?resume - Resume paused song'
    ],
    permissions: ['Connect'],
    cooldown: '1 second',
    details: 'Continue playback of a previously paused song from the exact position where it was paused.',
    features: [
      'Seamless resume',
      'Position restoration',
      'Quick playback control',
      'State preservation'
    ]
  },

  // Fun Commands
  'meme': {
    name: '?meme',
    category: 'Fun',
    description: 'Get a random meme from popular subreddits',
    usage: '?meme [subreddit]',
    examples: [
      '?meme - Get random meme',
      '?meme dankmemes - Get meme from specific subreddit',
      '?meme wholesome - Get wholesome meme'
    ],
    permissions: ['Send Messages'],
    cooldown: '3 seconds',
    details: 'Fetches random memes from various subreddits to entertain your server members. Content is filtered for appropriateness.',
    features: [
      'Multiple subreddit sources',
      'Content filtering',
      'Image and GIF support',
      'Fresh content daily'
    ]
  },
  '8ball': {
    name: '?8ball',
    category: 'Fun',
    description: 'Ask the magic 8-ball a question',
    usage: '?8ball <question>',
    examples: [
      '?8ball Will it rain tomorrow? - Ask about weather',
      '?8ball Should I buy pizza? - Ask for decision help',
      '?8ball Is this bot awesome? - Ask about the bot'
    ],
    permissions: ['Send Messages'],
    cooldown: '2 seconds',
    details: 'Get mystical answers to your questions from the magic 8-ball. Responses range from positive to negative to uncertain.',
    features: [
      'Mystical response system',
      'Varied answer pool',
      'Question validation',
      'Fun interaction design'
    ]
  },
  'joke': {
    name: '?joke',
    category: 'Fun',
    description: 'Get a random joke to lighten the mood',
    usage: '?joke [category]',
    examples: [
      '?joke - Get random joke',
      '?joke programming - Get programming joke',
      '?joke dad - Get dad joke'
    ],
    permissions: ['Send Messages'],
    cooldown: '2 seconds',
    details: 'Share random jokes with your server members. Jokes are categorized and family-friendly to maintain a positive environment.',
    features: [
      'Multiple joke categories',
      'Family-friendly content',
      'Fresh joke database',
      'Category filtering'
    ]
  },
  'coinflip': {
    name: '?coinflip',
    category: 'Fun',
    description: 'Flip a coin to make decisions',
    usage: '?coinflip [bet]',
    examples: [
      '?coinflip - Simple coin flip',
      '?coinflip heads - Bet on heads',
      '?coinflip tails - Bet on tails'
    ],
    permissions: ['Send Messages'],
    cooldown: '1 second',
    details: 'Flip a virtual coin to help make decisions or settle disputes. Results are completely random with 50/50 probability.',
    features: [
      'True random results',
      'Betting system',
      'Visual coin animation',
      'Result tracking'
    ]
  },
  'dice': {
    name: '?dice',
    category: 'Fun',
    description: 'Roll dice for games and decisions',
    usage: '?dice [sides] [count]',
    examples: [
      '?dice - Roll standard 6-sided die',
      '?dice 20 - Roll 20-sided die',
      '?dice 6 3 - Roll three 6-sided dice'
    ],
    permissions: ['Send Messages'],
    cooldown: '1 second',
    details: 'Roll virtual dice with customizable sides and quantity. Perfect for tabletop games, decision making, or random number generation.',
    features: [
      'Customizable die sides (2-100)',
      'Multiple dice rolling',
      'Sum calculation',
      'Visual dice display'
    ]
  },

  // Utility Commands
  'help': {
    name: '?help',
    category: 'Utility',
    description: 'Get help information about bot commands',
    usage: '?help [command]',
    examples: [
      '?help - View all available commands',
      '?help ban - Get detailed info about ban command',
      '?help music - View all music commands'
    ],
    permissions: ['Send Messages'],
    cooldown: '2 seconds',
    details: 'Comprehensive help system that provides information about all bot commands, their usage, and examples. Essential for learning the bot.',
    features: [
      'Command documentation',
      'Category filtering',
      'Usage examples',
      'Permission requirements'
    ]
  },
  'ping': {
    name: '?ping',
    category: 'Utility',
    description: 'Check bot latency and response time',
    usage: '?ping',
    examples: [
      '?ping - Check bot response time'
    ],
    permissions: ['Send Messages'],
    cooldown: '5 seconds',
    details: 'Measure the bot\'s response time and connection quality to Discord\'s servers. Useful for diagnosing performance issues.',
    features: [
      'Response time measurement',
      'API latency display',
      'Connection quality indicator',
      'Performance monitoring'
    ]
  },
  'serverinfo': {
    name: '?serverinfo',
    category: 'Utility',
    description: 'Display detailed information about the server',
    usage: '?serverinfo',
    examples: [
      '?serverinfo - View complete server information'
    ],
    permissions: ['Send Messages'],
    cooldown: '3 seconds',
    details: 'Comprehensive server statistics including member count, creation date, boost level, channels, roles, and other server details.',
    features: [
      'Complete server statistics',
      'Member demographics',
      'Boost information',
      'Channel and role counts'
    ]
  },
  'userinfo': {
    name: '?userinfo',
    category: 'Utility',
    description: 'Display information about a user',
    usage: '?userinfo [user]',
    examples: [
      '?userinfo - View your own information',
      '?userinfo @user - View another user\'s info',
      '?userinfo 123456789 - View user info by ID'
    ],
    permissions: ['Send Messages'],
    cooldown: '2 seconds',
    details: 'Show detailed user information including join date, account creation, roles, permissions, and activity status.',
    features: [
      'User account details',
      'Role and permission info',
      'Join date tracking',
      'Activity status display'
    ]
  },
  'avatar': {
    name: '?avatar',
    category: 'Utility',
    description: 'Display a user\'s avatar in full size',
    usage: '?avatar [user]',
    examples: [
      '?avatar - View your own avatar',
      '?avatar @user - View another user\'s avatar',
      '?avatar 123456789 - View avatar by user ID'
    ],
    permissions: ['Send Messages'],
    cooldown: '1 second',
    details: 'Display high-resolution user avatars with download links. Shows both server-specific and global avatars if different.',
    features: [
      'High-resolution display',
      'Download links',
      'Server vs global avatars',
      'Multiple format support'
    ]
  }
};

const CommandDetail = () => {
  const { commandName } = useParams<{ commandName: string }>();
  const [copied, setCopied] = useState(false);
  
  const command = commandName ? commandsData[commandName as keyof typeof commandsData] : null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!command) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center bg-branding-darker">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-4">Command Not Found</h1>
            <p className="text-gray-400 mb-6">The command you're looking for doesn't exist.</p>
            <Link to="/docs">
              <Button className="bg-branding-red hover:bg-branding-red/80">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Documentation
              </Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <section className="pt-20 md:pt-24 pb-8 px-4 bg-[url('/public/Bravers-uploads/42f97be2-5c98-43ad-b82d-8ba8983f7966.png')] bg-cover bg-center bg-opacity-10 relative">
        <div className="absolute inset-0 bg-branding-darker bg-opacity-90"></div>
        <div className="container mx-auto relative z-10">
          <div className="glass-card p-4 md:p-8 border-branding-red/20 backdrop-blur-md">
            <Link to="/docs" className="inline-flex items-center text-branding-red hover:text-branding-red/80 mb-6">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Documentation
            </Link>
            
            <div className="flex items-center gap-4 mb-6">
              <Shield className="text-branding-red w-8 h-8" />
              <div>
                <h1 className="text-3xl md:text-5xl font-bold text-gradient">
                  {command.name}
                </h1>
                <span className="bg-branding-red/20 text-branding-red px-3 py-1 rounded-full text-sm">
                  {command.category}
                </span>
              </div>
            </div>
            
            <p className="text-lg md:text-xl text-gray-300 mb-6">
              {command.description}
            </p>
          </div>
        </div>
      </section>

      <section className="py-8 px-4 flex-grow bg-branding-darker">
        <div className="container mx-auto max-w-4xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <div className="glass-card p-6">
                <h2 className="text-2xl font-bold text-white mb-4">Usage</h2>
                <div className="bg-branding-dark p-4 rounded-lg relative">
                  <code className="text-green-400 text-lg">{command.usage}</code>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="absolute top-2 right-2 text-gray-400 hover:text-white"
                    onClick={() => copyToClipboard(command.usage)}
                  >
                    {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div className="glass-card p-6">
                <h2 className="text-2xl font-bold text-white mb-4">Description</h2>
                <p className="text-gray-300 leading-relaxed">{command.details}</p>
              </div>

              <div className="glass-card p-6">
                <h2 className="text-2xl font-bold text-white mb-4">Examples</h2>
                <div className="space-y-3">
                  {command.examples.map((example, index) => (
                    <div key={index} className="bg-branding-dark p-3 rounded-lg relative">
                      <code className="text-green-400">{example}</code>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="absolute top-1 right-1 text-gray-400 hover:text-white"
                        onClick={() => copyToClipboard(example.split(' - ')[0])}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {command.features && (
                <div className="glass-card p-6">
                  <h2 className="text-2xl font-bold text-white mb-4">Features</h2>
                  <ul className="space-y-2">
                    {command.features.map((feature, index) => (
                      <li key={index} className="text-gray-300 flex items-start">
                        <span className="text-branding-red mr-2">•</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div className="glass-card p-6">
                <h3 className="text-xl font-bold text-white mb-4">Command Info</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-gray-400">Category:</span>
                    <span className="text-white ml-2">{command.category}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Cooldown:</span>
                    <span className="text-white ml-2">{command.cooldown}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Required Permissions:</span>
                    <div className="mt-1">
                      {command.permissions.map((perm, index) => (
                        <span key={index} className="bg-branding-red/20 text-branding-red px-2 py-1 rounded text-xs mr-1">
                          {perm}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card p-6">
                <h3 className="text-xl font-bold text-white mb-4">Need Help?</h3>
                <p className="text-gray-300 text-sm mb-4">
                  Having trouble with this command? Join our support server for assistance.
                </p>
                <Button className="w-full bg-branding-purple hover:bg-branding-purple/80">
                  Join Support Server
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CommandDetail;
