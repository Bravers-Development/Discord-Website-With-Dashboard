export type ArchiveNewsGroup = {
  title?: string;
  paragraphs?: string[];
  items?: string[];
};

export type ArchiveNewsSection = {
  title: string;
  paragraphs?: string[];
  items?: string[];
  groups?: ArchiveNewsGroup[];
};

export type ArchiveNewsArticle = {
  slug: string;
  version?: string;
  title: string;
  headline: string;
  description: string;
  publishedDate: string;
  publishedAt: string;
  category: string;
  sections: ArchiveNewsSection[];
};

export const ARCHIVE_NEWS: ArchiveNewsArticle[] = [
  {
    slug: 'bravers-v4-3-update',
    version: 'v4.3',
    title: 'Premium Production Mode Customization and Security Updates',
    headline: 'Bravers Update v4.3',
    description: 'Bravers v4.3 adds Premium Production Mode customization, slash-command help, and important Antinuke security, hierarchy, and stability improvements.',
    publishedDate: 'October 31, 2026 at 04:15 UTC',
    publishedAt: '2026-10-31T04:15:38Z',
    category: 'Product & security update',
    sections: [
      {
        title: 'New features and updates',
        groups: [
          {
            title: 'Premium Production Mode customization',
            paragraphs: ['Premium servers can now customize how Production Mode responds to trusted users. Configure per-action thresholds, burst detection, cross-action threat scores, sustained rate limits, Extra Owner leniency, and advanced timing.'],
            items: [
              'Available to the server owner, Extra Owners, and administrators whose highest role is strictly above Bravers.',
              'Free servers can continue using Production Mode with the default settings; custom thresholds require Premium.',
              'Manage settings from the Antinuke section of the Bravers dashboard: https://braversbot.vercel.app',
            ],
          },
          {
            title: 'Slash command help',
            paragraphs: ['The /help command is now available as a slash command, making command information accessible without a prefix.'],
          },
          {
            title: 'Interface improvements',
            paragraphs: ['Several interfaces across embeds and menus have been refined for a cleaner, more consistent experience.'],
          },
        ],
      },
      {
        title: 'Security and system updates',
        items: [
          'Hardened the Antinuke engine across multiple protection modules for faster, more precise detection during rapid or coordinated attacks.',
          'Punishment and revert actions now correctly skip users whose top role is equal to or above Bravers, avoiding unnecessary API calls and improving response speed.',
        ],
      },
      {
        title: 'Bug fixes and stability',
        items: [
          'Fixed message counts and loading issues in ?message and ?message leaderboard; leaderboard accuracy is restored.',
          'Additional under-the-hood security-stack fixes improve reliability and stability at scale.',
        ],
      },
    ],
  },
  {
    slug: 'bravers-v3-9-510',
    version: 'v3.9.510',
    title: 'Protection Modes and Antinuke Improvements',
    headline: 'Bravers Update v3.9.510',
    description: 'Bravers v3.9.510 adds Antinuke Protection Modes, new management commands, and important security, recovery, and stability improvements.',
    publishedDate: 'August 19, 2026',
    publishedAt: '2026-08-19T00:00:00Z',
    category: 'Security update',
    sections: [
      {
        title: 'Antinuke protection modes',
        paragraphs: ['When enabling Antinuke, server owners can choose the protection mode that best fits their server. Switch modes at any time with ?antinukemode.'],
        groups: [
          {
            title: 'Strict Mode',
            paragraphs: ['Maximum protection: the bot acts immediately against any unwhitelisted user who performs a protected action.'],
          },
          {
            title: 'Production Mode',
            paragraphs: ['Balanced protection for active servers. The bot monitors behavior and acts when activity is clearly abnormal, helping reduce false positives for staff.'],
          },
          {
            title: 'Commands',
            items: ['?antinukemode strict - Switch to Strict Mode.', '?antinukemode production - Switch to Production Mode.'],
          },
        ],
      },
      {
        title: 'New and updated commands',
        groups: [
          {
            title: 'Extra owners',
            items: ['?extraowner remove @user - Remove one extra owner.', '?extraowner reset - Clear all extra owners.'],
          },
          {
            title: 'Antinuke log channel',
            items: ['?logchannel disable - Remove the webhook and disable antinuke logging.'],
          },
          {
            title: 'Updated help menu',
            paragraphs: ['The Antinuke help menu now lists all available command groups, including Antinuke Recovery, Antinuke Mode, and Antinuke Logs.'],
          },
        ],
      },
      {
        title: 'Security and system updates',
        items: [
          'Hardened the internal protection engine across multiple protection modules for faster, more reliable detection of rapid or coordinated attacks.',
          'Fixed an issue that could cause the automatic guild snapshot system to silently skip servers. Recovery snapshots now work for all Antinuke-enabled servers.',
          'Supreme role state is now tracked and preserved across bot restarts to maintain protection continuity.',
        ],
      },
      {
        title: 'Bug fixes and improvements',
        items: [
          'Fixed burst handling so rapid consecutive events, such as multiple channel deletions within one second, are processed reliably.',
          'Resolved a database schema gap. Required Antinuke tables and columns are now ensured at startup without manual database changes.',
          'Additional security-stack fixes improve stability and reliability at scale.',
        ],
      },
    ],
  },
  {
    slug: 'bravers-v3-9-0',
    version: 'v3.9.0',
    title: 'Security, Customization, and Greet System Redesign',
    headline: 'Bravers Update v3.9.0',
    description: 'Bravers v3.9.0 upgrades AntiRaid and AntiNuke, introduces the Blacklist Word System and premium customization, and rebuilds the Greet System.',
    publishedDate: 'June 22, 2026',
    publishedAt: '2026-06-22T00:00:00Z',
    category: 'Product update',
    sections: [
      {
        title: 'Security updates',
        groups: [
          {
            title: 'AntiRaid major upgrade',
            items: [
              'Improved detection algorithms and faster responses to raids and automated attacks.',
              'Better false-positive protection.',
              'Smarter scaling based on server size, adapting protection for small and large communities.',
            ],
          },
          {
            title: 'AntiNuke security patches',
            items: [
              'Patched multiple security vulnerabilities and edge cases.',
              'Improved detection reliability and response speed.',
              'Enhanced protection against bypass attempts and smoother operation during high-activity attacks.',
            ],
          },
        ],
      },
      {
        title: 'Blacklist Word System',
        paragraphs: ['The Blacklist Word System uses Discord’s native AutoMod infrastructure for efficient moderation with virtually no performance impact.'],
        groups: [
          {
            title: 'Commands',
            items: [
              'blacklistword - Open the blacklist management panel.',
              'blacklistword add <word> - Add a blocked word.',
              'blacklistword remove <word> - Remove a blocked word.',
              'blacklistword reset - Clear all blocked words.',
              'blacklistword config - View current blocked words.',
              'blacklistword bypass add <role/user> - Add a bypass.',
              'blacklistword bypass remove <role/user> - Remove a bypass.',
              'blacklistword bypass list - View all bypasses.',
            ],
          },
          {
            title: 'Features and access',
            items: [
              'Supports up to 1,000 blocked words per server.',
              'Uses Discord AutoMod infrastructure.',
              'Requires Administrator permission and Manage Server permission for Bravers.',
            ],
          },
        ],
      },
      {
        title: 'Customize System (Premium)',
        paragraphs: ['Premium users can personalize how Bravers appears inside their server.'],
        groups: [
          {
            title: 'Commands',
            items: ['customize - Open the customization panel.', 'customize reset - Restore the default Bravers profile.'],
          },
          {
            title: 'Supported customization',
            items: ['Bot nickname', 'Bot avatar', 'Bot banner'],
          },
          {
            title: 'Access',
            items: [
              'Premium Guild: Any Administrator can use customization.',
              'Premium User: Requires Manage Nicknames permission and a role above the bot.',
            ],
          },
        ],
      },
      {
        title: 'Greet System redesign',
        paragraphs: ['The welcome system has been rebuilt for better performance, flexibility, and customization.'],
        groups: [
          {
            title: 'New commands',
            items: [
              '?greet setup',
              '?greet edit',
              '?greet reset',
              '?greet channel',
              '?greet test',
              '?greet config',
              '?greet autodelete <time>',
              '?greet embed',
              '?greet embed save <name>',
              '?greet embed edit <name>',
              '?greet embed use <name>',
              '?greet embed list',
              '?greet embed delete <name>',
              '?greet embed preview <name>',
              '?greet button (Premium)',
            ],
          },
          {
            title: 'Highlights',
            items: [
              'Full embed editor with live preview and a reusable embed template library.',
              'Multi-slot welcome system and interactive welcome buttons.',
              'Components V2 modern layout support.',
              'Advanced placeholders, including {user}, {server}, and {member_count}.',
            ],
          },
          {
            title: 'Plan limits',
            items: [
              'Free: 1 welcome slot, 2 saved templates, and 1 welcome button.',
              'Premium: 3 welcome slots, 10 saved templates, and 5 welcome buttons.',
            ],
          },
        ],
      },
      {
        title: 'Bug fixes and improvements',
        items: [
          'Fixed multiple AutoMod bugs and edge-case issues.',
          'Improved AutoMod stability and reliability.',
          'Optimized performance across multiple systems.',
          'Added further security hardening, backend improvements, and quality-of-life updates.',
        ],
      },
    ],
  },
  {
    slug: 'bravers-v3-7-10',
    version: 'v3.7.10',
    title: 'Premium and Custom Antinuke Controls',
    headline: 'Bravers Update v3.7.10',
    description: 'Bravers v3.7.10 migrates the bot to MySQL and Redis, launches Premium, adds custom Antinuke events and whitelists, and raises extra-owner limits.',
    publishedDate: 'May 18, 2026',
    publishedAt: '2026-05-18T00:00:00Z',
    category: 'System update',
    sections: [
      {
        title: 'System updates',
        items: [
          'Database overhaul: migrated the codebase to MySQL and implemented Redis for stronger, faster performance across bot operations.',
          'Bravers Premium: introduced Premium for guilds and users, enabling a dedicated performance experience and supporting continued development.',
        ],
      },
      {
        title: 'Command updates and features',
        groups: [
          {
            title: 'Custom Antinuke events and whitelists',
            paragraphs: ['The Antinuke whitelist system now provides more precise control over protected events and trusted users.'],
            items: [
              'Free plan: Enable one specific event, such as Ban, Channel Create, or Role Delete, or activate all events.',
              'Free plan: Whitelist a user for up to two specific events or grant access to all events.',
              'Premium: Customize individual events without restrictions and add 40+ users and bots to the whitelist.',
            ],
          },
          {
            title: 'Extra owner limits increased',
            items: [
              'Free plan: Add up to 2 extra owners, increased from 1.',
              'Premium users and guilds: Add 5 or more extra owners.',
            ],
          },
        ],
      },
      {
        title: 'Bug fixes and improvements',
        items: [
          'Fixed an issue that could leave giveaways stuck instead of ending properly.',
          'Fixed Antinuke delays so protections and punishments are instant; also improved the protection algorithm and fixed related bugs.',
          'Patched known abusive and insecure access issues to better protect server hierarchy.',
        ],
      },
    ],
  },
  {
    slug: 'infrastructure-transition-resolved',
    title: 'Infrastructure transition completed',
    headline: 'Bravers infrastructure transition and service restoration',
    description: 'Bravers moved to a new infrastructure provider after Silly Development closed. The transition was completed on November 20, 2025.',
    publishedDate: 'November 15, 2025',
    publishedAt: '2025-11-15T03:32:00Z',
    category: 'Service update',
    sections: [
      {
        title: 'Infrastructure transition',
        paragraphs: [
          'Following the closure of our partner Silly Development, Bravers began transitioning to a new infrastructure provider. The transition continued through November, and users could experience downtime or performance issues.',
          'The transition was completed and the reported issues were fixed on November 20, 2025.',
        ],
      },
      {
        title: 'Thank you',
        paragraphs: ['We apologize for the inconvenience and appreciate your patience while we worked to stabilize the bot.'],
      },
    ],
  },
  {
    slug: 'giveaway-ending-issue-fixed-2025',
    title: 'Giveaway ending issue fixed',
    headline: 'Bravers giveaway ending issue fixed',
    description: 'The problem preventing giveaways from ending correctly has been fixed.',
    publishedDate: 'September 21, 2025',
    publishedAt: '2025-09-21T17:08:00Z',
    category: 'Bug fix',
    sections: [
      {
        title: 'Giveaways are working again',
        paragraphs: ['The issue that prevented giveaways from ending has been fixed.'],
        items: ['Start a giveaway with ?gstart or /gstart.'],
      },
    ],
  },
  {
    slug: 'message-counting-system-fixed',
    title: 'Message counting system fixed',
    headline: 'Bravers message counting system fixed',
    description: 'The message counting system is fixed, with commands for viewing counts, leaderboards, and server-owner resets.',
    publishedDate: 'May 21, 2025',
    publishedAt: '2025-05-21T15:45:00Z',
    category: 'Bug fix',
    sections: [
      {
        title: 'Message counts and leaderboards',
        items: [
          '?message [user] - View a user’s total and daily message counts.',
          '?message leaderboard - View the server’s top message count.',
          '?message leaderboard daily - View the daily message leaderboard.',
          '?message leaderboard weekly - View the weekly message leaderboard.',
          '?message leaderboard monthly - View the monthly message leaderboard.',
        ],
      },
      {
        title: 'Server-owner reset commands',
        items: [
          '?message resetguild - Reset the server’s message-count data.',
          '?message reset <user> - Reset a user’s message-count data. Server owners only.',
        ],
      },
    ],
  },
  {
    slug: 'bravers-v3-launch',
    title: 'Bravers V3 is now live',
    headline: 'Bravers V3 launch',
    description: 'Bravers V3 launches with improved performance, greater stability, and new bot features.',
    publishedDate: 'May 7, 2025',
    publishedAt: '2025-05-07T07:13:00Z',
    category: 'Product update',
    sections: [
      {
        title: 'What’s new',
        items: [
          'Enhanced performance: Bravers is faster, more stable, and more efficient.',
          'New features and tools to improve the experience for your community.',
        ],
      },
      {
        title: 'Featured commands',
        items: [
          '?play - Use the music features.',
          '?message - Use the message counter.',
          'See the documentation at https://braversbot.vercel.app/docs.',
        ],
      },
      {
        title: 'Looking ahead',
        paragraphs: ['This update focuses on improving performance and expanding Bravers’ capabilities. Thank you for your continued support.'],
      },
    ],
  },
  {
    slug: 'music-feature-temporarily-removed',
    title: 'Music feature temporarily removed',
    headline: 'Bravers music feature temporarily removed',
    description: 'The music feature was temporarily removed while the team worked on improvements, with plans to bring it back.',
    publishedDate: 'October 31, 2024',
    publishedAt: '2024-10-31T21:36:00Z',
    category: 'Service update',
    sections: [
      {
        title: 'Music feature update',
        paragraphs: [
          'The music feature was temporarily removed while improvements were being developed. The team planned to bring it back in a future update.',
          'Thank you for your patience. The team welcomed questions and feedback while work continued.',
        ],
      },
    ],
  },
  {
    slug: 'embed-builder-command-added',
    title: 'Embed builder command added',
    headline: 'Bravers embed builder command',
    description: 'Create embeds with the new ?embed command.',
    publishedDate: 'September 8, 2024',
    publishedAt: '2024-09-08T02:47:00Z',
    category: 'New feature',
    sections: [
      {
        title: 'New command',
        items: ['?embed - Open the embed builder.'],
      },
    ],
  },
  {
    slug: 'giveaway-database-migrated-to-sqlite',
    title: 'Giveaway database migrated to SQLite',
    headline: 'Bravers giveaway database migration',
    description: 'The giveaway database moved to SQLite3, alongside giveaway start, end, and reroll commands.',
    publishedDate: 'August 29, 2024',
    publishedAt: '2024-08-29T20:35:00Z',
    category: 'System update',
    sections: [
      {
        title: 'Database migration',
        paragraphs: ['The giveaway database has been migrated to SQLite3 for improved reliability.'],
      },
      {
        title: 'Giveaway commands',
        items: [
          '?gstart <duration> <winner count> <prize> [image] or /gstart - Start a giveaway.',
          '?gend <giveaway id> - End a giveaway.',
          '?greroll <giveaway id> - Reroll a giveaway winner.',
        ],
      },
    ],
  },
  {
    slug: 'ship-game-added',
    title: 'Ship game added',
    headline: 'Bravers ship game and channel controls',
    description: 'A new ship game lets members pair themselves or other users, with commands to ignore selected channels.',
    publishedDate: 'August 29, 2024',
    publishedAt: '2024-08-29T19:44:00Z',
    category: 'New feature',
    sections: [
      {
        title: 'Ship game',
        items: ['?ship - Play with a random pairing.', '?ship <user1> <user2> - Pair two users.'],
      },
      {
        title: 'Ignore channels',
        items: ['?ship_ignore add #channel - Ignore a channel.', '?ship_ignore remove #channel - Stop ignoring a channel.'],
      },
    ],
  },
  {
    slug: 'advanced-afk-system-added',
    title: 'Advanced AFK system added',
    headline: 'Bravers advanced AFK system',
    description: 'Bravers added an advanced AFK system for servers.',
    publishedDate: 'June 29, 2024',
    publishedAt: '2024-06-29T20:24:00Z',
    category: 'New feature',
    sections: [
      {
        title: 'AFK system',
        paragraphs: ['An advanced AFK system has been added to Bravers. Enjoy!'],
      },
    ],
  },
  {
    slug: 'giveaway-timeout-issue-fixed',
    title: 'Giveaway timeout and winner announcement fixed',
    headline: 'Bravers giveaway timeout and announcement fix',
    description: 'The giveaway timeout issue and failure to announce a winner have been fixed.',
    publishedDate: 'June 14, 2024',
    publishedAt: '2024-06-14T22:35:00Z',
    category: 'Bug fix',
    sections: [
      {
        title: 'Giveaway fix',
        paragraphs: ['The timeout and missing winner announcement problems have been fixed.'],
        items: ['Start a giveaway with ?gstart <duration> <winner(s)> <prize>.'],
      },
    ],
  },
  {
    slug: 'multiple-emoji-steal-command',
    title: 'Multiple emoji steal command added',
    headline: 'Bravers multiple emoji steal command',
    description: 'The emoji steal command now accepts multiple emojis at once.',
    publishedDate: 'June 12, 2024',
    publishedAt: '2024-06-12T14:18:00Z',
    category: 'New feature',
    sections: [
      {
        title: 'Steal multiple emojis',
        items: ['?steal <emoji> <emoji> - Add multiple emojis in one command.'],
      },
    ],
  },
  {
    slug: 'bot-maintenance-and-protection-status',
    title: 'Bot maintenance and protection status',
    headline: 'Bravers maintenance and Antinuke status',
    description: 'Bravers was expected to be offline for about 24 hours for major updates; Antinuke and Raidmode remained operational.',
    publishedDate: 'June 1, 2024',
    publishedAt: '2024-06-01T00:12:00Z',
    category: 'Service update',
    sections: [
      {
        title: 'Scheduled maintenance',
        paragraphs: ['Bravers was expected to be offline for approximately 24 hours while major updates were made.'],
      },
      {
        title: 'Protection availability',
        paragraphs: ['Antinuke and Raidmode remained operational during the maintenance period.'],
      },
    ],
  },
];
