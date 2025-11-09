#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import Parser from "rss-parser";

// RSS feed URLs
const FEEDS = {
  hackernews: "https://hnrss.org/newest",
  hackernewsFrontPage: "https://hnrss.org/frontpage",
};

// Keywords to identify AI-related content
const AI_KEYWORDS = [
  "ai", "artificial intelligence", "machine learning", "ml",
  "deep learning", "neural network", "llm", "gpt", "chatgpt",
  "claude", "gemini", "openai", "anthropic", "generative",
  "transformer", "nlp", "computer vision", "reinforcement learning"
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

  constructor() {
    this.server = new Server(
      {
        name: "ai-news-server",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.parser = new Parser();
    this.setupHandlers();
  }

  private setupHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: "get_ai_news",
            description: "Fetch recent AI-related news from Hacker News RSS feed. Returns filtered items containing AI/ML related keywords.",
            inputSchema: {
              type: "object",
              properties: {
                limit: {
                  type: "number",
                  description: "Maximum number of items to return (default: 10)",
                  default: 10,
                },
                source: {
                  type: "string",
                  description: "Feed source: 'newest' for all posts or 'frontpage' for front page only",
                  enum: ["newest", "frontpage"],
                  default: "newest",
                },
              },
            },
          } as Tool,
          {
            name: "search_news",
            description: "Search for news items matching specific keywords in title or content",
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
              },
              required: ["keywords"],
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

  private isAIRelated(item: FeedItem): boolean {
    const searchText = `${item.title} ${item.contentSnippet || ""}`.toLowerCase();
    return AI_KEYWORDS.some(keyword => searchText.includes(keyword.toLowerCase()));
  }

  private async getAINews(args: any) {
    const limit = args.limit || 10;
    const source = args.source || "newest";
    
    const feedUrl = source === "frontpage" ? FEEDS.hackernewsFrontPage : FEEDS.hackernews;
    const feed = await this.parser.parseURL(feedUrl);

    const aiItems = feed.items
      .filter(item => this.isAIRelated(item as FeedItem))
      .slice(0, limit)
      .map(item => ({
        title: item.title,
        link: item.link,
        pubDate: item.pubDate,
        creator: item.creator,
      }));

    const summary = `Found ${aiItems.length} AI-related items:\n\n${aiItems
      .map((item, idx) => `${idx + 1}. ${item.title}\n   ${item.link}\n   Published: ${item.pubDate}`)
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

    const feed = await this.parser.parseURL(FEEDS.hackernews);

    const matchingItems = feed.items
      .filter(item => {
        const searchText = `${item.title} ${item.contentSnippet || ""}`.toLowerCase();
        return keywords.some((keyword: string) => searchText.includes(keyword));
      })
      .slice(0, limit)
      .map(item => ({
        title: item.title,
        link: item.link,
        pubDate: item.pubDate,
        creator: item.creator,
      }));

    const summary = `Found ${matchingItems.length} items matching "${args.keywords}":\n\n${matchingItems
      .map((item, idx) => `${idx + 1}. ${item.title}\n   ${item.link}\n   Published: ${item.pubDate}`)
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

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("AI News MCP Server running on stdio");
  }
}

const server = new AINewsServer();
server.run().catch(console.error);