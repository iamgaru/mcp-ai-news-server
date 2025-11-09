#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import Parser from "rss-parser";
import cron from "node-cron";
import { ConfigManager } from "./config.js";
import { NotificationService, type NewsItem } from "./notifications.js";

// RSS feed URLs organized by source
const FEEDS = {
  // Hacker News
  hackernews: "https://hnrss.org/newest",
  hackernewsFrontPage: "https://hnrss.org/frontpage",

  // Tech News Sites
  techcrunch: "https://techcrunch.com/feed/",
  arstechnica: "https://feeds.arstechnica.com/arstechnica/index",
  theverge: "https://www.theverge.com/rss/index.xml",
  wired: "https://www.wired.com/feed/rss",
  engadget: "https://www.engadget.com/rss.xml",
  zdnet: "https://www.zdnet.com/news/rss.xml",

  // AI/Tech Publications
  mitaitech: "https://www.technologyreview.com/feed/",
  venturebeat: "https://venturebeat.com/feed/",
  aitrends: "https://www.aitrends.com/feed/",

  // Developer/Tech Communities
  devto: "https://dev.to/feed",
  medium: "https://medium.com/feed/tag/artificial-intelligence",
  mediumML: "https://medium.com/feed/tag/machine-learning",

  // Research & Academic
  arxiv: "https://rss.arxiv.org/rss/cs.AI",
  arxivML: "https://rss.arxiv.org/rss/cs.LG",
  arxivCL: "https://rss.arxiv.org/rss/cs.CL",

  // Company/Product Blogs (working ones)
  google: "https://blog.google/technology/ai/rss/",
  nvidia: "https://blogs.nvidia.com/feed/",
  microsoft: "https://blogs.microsoft.com/ai/feed/",
};

// Feed categories for easier selection
const FEED_CATEGORIES = {
  hackernews: ["hackernews", "hackernewsFrontPage"],
  tech: ["techcrunch", "arstechnica", "theverge", "wired", "engadget", "zdnet"],
  ai: ["mitaitech", "venturebeat", "aitrends", "google", "nvidia", "microsoft"],
  research: ["arxiv", "arxivML", "arxivCL"],
  community: ["devto", "medium", "mediumML"],
  all: Object.keys(FEEDS),
};

// Keywords to identify AI-related content
const AI_KEYWORDS = [
  "ai", "artificial intelligence", "machine learning", "ml",
  "deep learning", "neural network", "llm", "gpt", "chatgpt",
  "claude", "gemini", "openai", "anthropic", "generative",
  "transformer", "nlp", "computer vision", "reinforcement learning",
  "neural", "model", "training", "inference", "prompt", "embedding",
  "diffusion", "stable diffusion", "midjourney", "dall-e", "copilot"
];

interface FeedItem {
  title: string;
  link: string;
  pubDate: string;
  contentSnippet?: string;
  creator?: string;
}

class AINewsServer {
  private server: Server;
  private parser: Parser;
  private configManager: ConfigManager;
  private notificationService: NotificationService;
  private cronJob: cron.ScheduledTask | null = null;

  constructor() {
    this.server = new Server(
      {
        name: "ai-news-server",
        version: "2.1.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.parser = new Parser();
    this.configManager = new ConfigManager();
    this.notificationService = new NotificationService();
    this.setupHandlers();
    this.initializeScheduler();
  }

  private setupHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: "get_ai_news",
            description: "Fetch recent AI-related news from multiple RSS feeds. Can filter by category or specific source. Returns filtered items containing AI/ML related keywords.",
            inputSchema: {
              type: "object",
              properties: {
                limit: {
                  type: "number",
                  description: "Maximum number of items to return (default: 10)",
                  default: 10,
                },
                category: {
                  type: "string",
                  description: "Feed category: 'all', 'hackernews', 'tech', 'ai', 'research', or 'community'",
                  enum: ["all", "hackernews", "tech", "ai", "research", "community"],
                  default: "all",
                },
                sources: {
                  type: "array",
                  description: "Specific feed sources (optional, overrides category). Available: hackernews, hackernewsFrontPage, techcrunch, arstechnica, theverge, wired, engadget, zdnet, mitaitech, venturebeat, aitrends, devto, medium, mediumML, arxiv, arxivML, arxivCL, google, nvidia, microsoft",
                  items: {
                    type: "string"
                  }
                },
              },
            },
          } as Tool,
          {
            name: "search_news",
            description: "Search for news items matching specific keywords across multiple sources",
            inputSchema: {
              type: "object",
              properties: {
                keywords: {
                  type: "string",
                  description: "Keywords to search for (comma-separated)",
                },
                limit: {
                  type: "number",
                  description: "Maximum number of items to return (default: 10)",
                  default: 10,
                },
                category: {
                  type: "string",
                  description: "Feed category to search in: 'all', 'hackernews', 'tech', 'ai', 'research', or 'community'",
                  enum: ["all", "hackernews", "tech", "ai", "research", "community"],
                  default: "all",
                },
                sources: {
                  type: "array",
                  description: "Specific feed sources to search (optional, overrides category)",
                  items: {
                    type: "string"
                  }
                },
              },
              required: ["keywords"],
            },
          } as Tool,
          {
            name: "list_sources",
            description: "List all available news sources and categories",
            inputSchema: {
              type: "object",
              properties: {},
            },
          } as Tool,
          {
            name: "configure_schedule",
            description: "Configure scheduled notifications (daily digest). Set time, timezone, and enable/disable",
            inputSchema: {
              type: "object",
              properties: {
                enabled: {
                  type: "boolean",
                  description: "Enable or disable scheduled notifications"
                },
                cronExpression: {
                  type: "string",
                  description: "Cron expression for schedule (e.g., '0 8 * * *' for 8 AM daily)"
                },
                timezone: {
                  type: "string",
                  description: "Timezone (e.g., 'Australia/Sydney', 'America/New_York')"
                },
                category: {
                  type: "string",
                  description: "News category for digest",
                  enum: ["all", "hackernews", "tech", "ai", "research", "community"]
                },
                limit: {
                  type: "number",
                  description: "Number of items in digest"
                }
              },
            },
          } as Tool,
          {
            name: "configure_notifications",
            description: "Configure email and desktop notifications settings",
            inputSchema: {
              type: "object",
              properties: {
                desktop: {
                  type: "object",
                  description: "Desktop notification settings",
                  properties: {
                    enabled: { type: "boolean" },
                    title: { type: "string" },
                    sound: { type: "boolean" }
                  }
                },
                email: {
                  type: "object",
                  description: "Email notification settings",
                  properties: {
                    enabled: { type: "boolean" },
                    to: { type: "string" },
                    from: { type: "string" },
                    subject: { type: "string" }
                  }
                }
              },
            },
          } as Tool,
          {
            name: "get_config",
            description: "Get current configuration including schedule and notification settings",
            inputSchema: {
              type: "object",
              properties: {},
            },
          } as Tool,
          {
            name: "send_digest_now",
            description: "Send a digest immediately (testing or on-demand)",
            inputSchema: {
              type: "object",
              properties: {
                desktop: {
                  type: "boolean",
                  description: "Send desktop notification",
                  default: true
                },
                email: {
                  type: "boolean",
                  description: "Send email notification",
                  default: false
                }
              },
            },
          } as Tool,
        ],
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        if (name === "get_ai_news") {
          return await this.getAINews(args);
        } else if (name === "search_news") {
          return await this.searchNews(args);
        } else if (name === "list_sources") {
          return await this.listSources();
        } else if (name === "configure_schedule") {
          return await this.configureSchedule(args);
        } else if (name === "configure_notifications") {
          return await this.configureNotifications(args);
        } else if (name === "get_config") {
          return await this.getConfig();
        } else if (name === "send_digest_now") {
          return await this.sendDigestNow(args);
        } else {
          throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: "text",
              text: `Error: ${errorMessage}`,
            },
          ],
        };
      }
    });
  }

  private async listSources() {
    const sourceList = Object.entries(FEED_CATEGORIES)
      .map(([category, sources]) => {
        return `**${category.toUpperCase()}**\n${sources.map(s => `  - ${s}: ${FEEDS[s as keyof typeof FEEDS]}`).join('\n')}`;
      })
      .join('\n\n');

    return {
      content: [
        {
          type: "text",
          text: `Available News Sources:\n\n${sourceList}\n\nTotal: ${Object.keys(FEEDS).length} sources`,
        },
      ],
    };
  }

  private getSourcesToFetch(args: any): string[] {
    // If specific sources provided, use those
    if (args.sources && Array.isArray(args.sources) && args.sources.length > 0) {
      return args.sources.filter((s: string) => s in FEEDS);
    }

    // Otherwise use category
    const category = args.category || "all";
    return FEED_CATEGORIES[category as keyof typeof FEED_CATEGORIES] || FEED_CATEGORIES.all;
  }

  private isAIRelated(item: FeedItem): boolean {
    const searchText = `${item.title} ${item.contentSnippet || ""}`.toLowerCase();
    return AI_KEYWORDS.some(keyword => searchText.includes(keyword.toLowerCase()));
  }

  private async getAINews(args: any) {
    const limit = args.limit || 10;
    const sourcesToFetch = this.getSourcesToFetch(args);

    // Fetch all feeds in parallel
    const feedPromises = sourcesToFetch.map(async (sourceKey) => {
      try {
        const feedUrl = FEEDS[sourceKey as keyof typeof FEEDS];
        const feed = await this.parser.parseURL(feedUrl);
        return feed.items.map(item => ({
          ...item,
          source: sourceKey,
        }));
      } catch (error) {
        console.error(`Error fetching ${sourceKey}:`, error);
        return [];
      }
    });

    const allFeeds = await Promise.all(feedPromises);
    const allItems = allFeeds.flat();

    // Filter for AI-related content
    const aiItems = allItems
      .filter(item => this.isAIRelated(item as FeedItem))
      .sort((a, b) => {
        const dateA = new Date(a.pubDate || 0).getTime();
        const dateB = new Date(b.pubDate || 0).getTime();
        return dateB - dateA; // Most recent first
      })
      .slice(0, limit)
      .map(item => ({
        title: item.title,
        link: item.link,
        pubDate: item.pubDate,
        source: item.source,
        creator: item.creator,
      }));

    const summary = `Found ${aiItems.length} AI-related items from ${sourcesToFetch.length} source(s):\n\n${aiItems
      .map((item, idx) => `${idx + 1}. ${item.title}\n   Source: ${item.source}\n   ${item.link}\n   Published: ${item.pubDate || 'N/A'}`)
      .join("\n\n")}`;

    return {
      content: [
        {
          type: "text",
          text: summary,
        },
      ],
    };
  }

  private async searchNews(args: any) {
    const keywords = args.keywords.toLowerCase().split(",").map((k: string) => k.trim());
    const limit = args.limit || 10;
    const sourcesToFetch = this.getSourcesToFetch(args);

    // Fetch all feeds in parallel
    const feedPromises = sourcesToFetch.map(async (sourceKey) => {
      try {
        const feedUrl = FEEDS[sourceKey as keyof typeof FEEDS];
        const feed = await this.parser.parseURL(feedUrl);
        return feed.items.map(item => ({
          ...item,
          source: sourceKey,
        }));
      } catch (error) {
        console.error(`Error fetching ${sourceKey}:`, error);
        return [];
      }
    });

    const allFeeds = await Promise.all(feedPromises);
    const allItems = allFeeds.flat();

    // Filter by keywords
    const matchingItems = allItems
      .filter(item => {
        const searchText = `${item.title} ${item.contentSnippet || ""}`.toLowerCase();
        return keywords.some((keyword: string) => searchText.includes(keyword));
      })
      .sort((a, b) => {
        const dateA = new Date(a.pubDate || 0).getTime();
        const dateB = new Date(b.pubDate || 0).getTime();
        return dateB - dateA; // Most recent first
      })
      .slice(0, limit)
      .map(item => ({
        title: item.title,
        link: item.link,
        pubDate: item.pubDate,
        source: item.source,
        creator: item.creator,
      }));

    const summary = `Found ${matchingItems.length} items matching "${args.keywords}" from ${sourcesToFetch.length} source(s):\n\n${matchingItems
      .map((item, idx) => `${idx + 1}. ${item.title}\n   Source: ${item.source}\n   ${item.link}\n   Published: ${item.pubDate || 'N/A'}`)
      .join("\n\n")}`;

    return {
      content: [
        {
          type: "text",
          text: summary,
        },
      ],
    };
  }

  private async configureSchedule(args: any) {
    const config = this.configManager.getConfig();

    if (args.enabled !== undefined) {
      config.schedule.enabled = args.enabled;
    }
    if (args.cronExpression) {
      // Validate cron expression
      if (!cron.validate(args.cronExpression)) {
        throw new Error(`Invalid cron expression: ${args.cronExpression}`);
      }
      config.schedule.cronExpression = args.cronExpression;
    }
    if (args.timezone) {
      config.schedule.timezone = args.timezone;
    }
    if (args.category) {
      config.digest.category = args.category;
    }
    if (args.limit) {
      config.digest.limit = args.limit;
    }

    this.configManager.saveConfig(config);

    // Restart scheduler if needed
    if (this.cronJob) {
      this.cronJob.stop();
      this.cronJob = null;
    }
    this.initializeScheduler();

    return {
      content: [
        {
          type: "text",
          text: `✅ Schedule configured:\n\nEnabled: ${config.schedule.enabled}\nSchedule: ${config.schedule.cronExpression}\nTimezone: ${config.schedule.timezone}\nCategory: ${config.digest.category}\nLimit: ${config.digest.limit}\n\n${config.schedule.enabled ? '🟢 Scheduler is now running' : '🔴 Scheduler is disabled'}`,
        },
      ],
    };
  }

  private async configureNotifications(args: any) {
    const config = this.configManager.getConfig();

    if (args.desktop) {
      config.notifications.desktop = { ...config.notifications.desktop, ...args.desktop };
    }
    if (args.email) {
      config.notifications.email = { ...config.notifications.email, ...args.email };
    }

    this.configManager.saveConfig(config);

    return {
      content: [
        {
          type: "text",
          text: `✅ Notification settings updated:\n\nDesktop: ${config.notifications.desktop.enabled ? 'Enabled' : 'Disabled'}\nEmail: ${config.notifications.email.enabled ? 'Enabled' : 'Disabled'}${config.notifications.email.enabled ? `\nEmail to: ${config.notifications.email.to}` : ''}`,
        },
      ],
    };
  }

  private async getConfig() {
    const config = this.configManager.getConfig();

    return {
      content: [
        {
          type: "text",
          text: `Current Configuration:\n\n${JSON.stringify(config, null, 2)}`,
        },
      ],
    };
  }

  private async sendDigestNow(args: any) {
    const config = this.configManager.getConfig();
    const sendDesktop = args.desktop !== undefined ? args.desktop : config.notifications.desktop.enabled;
    const sendEmail = args.email !== undefined ? args.email : config.notifications.email.enabled;

    // Fetch news
    const newsArgs = {
      limit: config.digest.limit,
      category: config.digest.category,
      sources: config.digest.sources.length > 0 ? config.digest.sources : undefined,
    };

    const newsResult: any = await this.getAINews(newsArgs);
    const newsText = newsResult.content[0].text;

    // Parse news items from the result
    const items = this.parseNewsItems(newsText);

    // Send notifications
    const results: string[] = [];

    if (sendDesktop) {
      try {
        await this.notificationService.sendDesktopNotification(
          config.notifications.desktop,
          items
        );
        results.push('✅ Desktop notification sent');
      } catch (error) {
        results.push(`❌ Desktop notification failed: ${error}`);
      }
    }

    if (sendEmail) {
      try {
        await this.notificationService.sendEmailNotification(
          config.notifications.email,
          items
        );
        results.push('✅ Email notification sent');
      } catch (error) {
        results.push(`❌ Email notification failed: ${error}`);
      }
    }

    return {
      content: [
        {
          type: "text",
          text: `Digest sent!\n\n${results.join('\n')}\n\n${newsText}`,
        },
      ],
    };
  }

  private parseNewsItems(newsText: string): NewsItem[] {
    const items: NewsItem[] = [];
    const lines = newsText.split('\n');

    let currentItem: Partial<NewsItem> | null = null;

    for (const line of lines) {
      const trimmed = line.trim();

      // Match title line (starts with number)
      if (/^\d+\.\s/.test(trimmed)) {
        if (currentItem && currentItem.title && currentItem.link) {
          items.push(currentItem as NewsItem);
        }
        currentItem = {
          title: trimmed.replace(/^\d+\.\s/, ''),
        };
      }
      // Match source line
      else if (trimmed.startsWith('Source:')) {
        if (currentItem) {
          currentItem.source = trimmed.replace('Source:', '').trim();
        }
      }
      // Match link line (contains http)
      else if (trimmed.startsWith('http')) {
        if (currentItem) {
          currentItem.link = trimmed;
        }
      }
      // Match published line
      else if (trimmed.startsWith('Published:')) {
        if (currentItem) {
          currentItem.pubDate = trimmed.replace('Published:', '').trim();
        }
      }
    }

    // Add last item
    if (currentItem && currentItem.title && currentItem.link) {
      items.push(currentItem as NewsItem);
    }

    return items;
  }

  private initializeScheduler() {
    const config = this.configManager.getConfig();

    if (!config.schedule.enabled) {
      console.error('📅 Scheduler is disabled');
      return;
    }

    try {
      this.cronJob = cron.schedule(
        config.schedule.cronExpression,
        async () => {
          console.error(`🔔 Running scheduled digest at ${new Date().toISOString()}`);
          try {
            await this.sendDigestNow({});
          } catch (error) {
            console.error('❌ Scheduled digest failed:', error);
          }
        },
        {
          timezone: config.schedule.timezone,
        }
      );

      console.error(`✅ Scheduler initialized: ${config.schedule.cronExpression} (${config.schedule.timezone})`);
    } catch (error) {
      console.error('❌ Failed to initialize scheduler:', error);
    }
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("AI News MCP Server running on stdio");

    const config = this.configManager.getConfig();
    if (config.schedule.enabled) {
      console.error(`📅 Scheduled digest: ${config.schedule.cronExpression} (${config.schedule.timezone})`);
    }
  }
}

const server = new AINewsServer();
server.run().catch(console.error);