# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Claude Desktop                          │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │          User asks: "Get AI news"                  │    │
│  └────────────────────────────────────────────────────┘    │
│                           │                                  │
│                           ▼                                  │
│  ┌────────────────────────────────────────────────────┐    │
│  │         MCP Client (built into Claude)             │    │
│  │     - Discovers available tools                     │    │
│  │     - Sends JSON-RPC requests                       │    │
│  │     - Receives responses                            │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────┬───────────────────────────────────┘
                          │ stdio (stdin/stdout)
                          │ JSON-RPC Protocol
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              MCP AI News Server (Node.js)                    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │         StdioServerTransport                        │    │
│  │     - Reads from stdin                              │    │
│  │     - Writes to stdout                              │    │
│  └────────────────┬───────────────────────────────────┘    │
│                   │                                          │
│                   ▼                                          │
│  ┌────────────────────────────────────────────────────┐    │
│  │         MCP Server (from SDK)                       │    │
│  │     - Handles protocol messages                     │    │
│  │     - Routes requests to handlers                   │    │
│  └────────────────┬───────────────────────────────────┘    │
│                   │                                          │
│                   ▼                                          │
│  ┌────────────────────────────────────────────────────┐    │
│  │         Request Handlers                            │    │
│  │     - ListToolsRequestSchema                        │    │
│  │     - CallToolRequestSchema                         │    │
│  └────────────────┬───────────────────────────────────┘    │
│                   │                                          │
│                   ▼                                          │
│  ┌────────────────────────────────────────────────────┐    │
│  │         Tool Implementations                        │    │
│  │     - getAINews()                                   │    │
│  │     - searchNews()                                  │    │
│  │     - isAIRelated() filter                          │    │
│  └────────────────┬───────────────────────────────────┘    │
└────────────────────┼───────────────────────────────────────┘
                     │ HTTP(S)
                     │
                     ▼
         ┌───────────────────────────┐
         │   Hacker News RSS Feeds   │
         │                           │
         │   - hnrss.org/newest      │
         │   - hnrss.org/frontpage   │
         └───────────────────────────┘
```

## Communication Flow

### 1. Tool Discovery (on startup)

```
Claude Desktop                    MCP Server
     │                                │
     ├─── tools/list ────────────────>│
     │                                │
     │                           ┌────┴────┐
     │                           │ Returns │
     │                           │ list of │
     │                           │ tools   │
     │                           └────┬────┘
     │<─── [get_ai_news,            │
     │       search_news] ───────────┘
     │
```

### 2. Tool Execution

```
User: "Get me AI news"
     │
     ▼
Claude Desktop
     │ Decides to use get_ai_news tool
     │
     ├─── tools/call ──────────────>│
     │    {                          │
     │      name: "get_ai_news",     │
     │      arguments: {             │
     │        limit: 10              │
     │      }                        │
     │    }                          │
     │                               │
     │                          ┌────┴────┐
     │                          │ Fetch   │
     │                          │ RSS     │
     │                          │ Feed    │
     │                          └────┬────┘
     │                               │
     │                          ┌────┴────┐
     │                          │ Filter  │
     │                          │ AI      │
     │                          │ Content │
     │                          └────┬────┘
     │                               │
     │<─── Results ──────────────────┘
     │    {
     │      content: [{
     │        type: "text",
     │        text: "Found 10 AI items..."
     │      }]
     │    }
     │
     ▼
Display to User
```

## Data Flow

```
┌──────────┐       ┌──────────┐       ┌──────────┐       ┌──────────┐
│          │       │          │       │          │       │          │
│  RSS     │──────>│  Parser  │──────>│  Filter  │──────>│  Format  │
│  Feed    │       │          │       │  AI      │       │  Output  │
│          │       │          │       │  Content │       │          │
└──────────┘       └──────────┘       └──────────┘       └──────────┘
    │                                      │
    │                                      │
    └──> Raw XML/RSS                       └──> AI Keywords:
         All HN posts                           - "ai", "gpt",
                                                 - "machine learning"
                                                 - etc.
```

## Component Responsibilities

### Claude Desktop
- **User Interface**: Displays chat interface
- **MCP Client**: Built-in MCP protocol client
- **Tool Integration**: Automatically discovers and uses available tools
- **Response Handling**: Formats and displays tool results

### MCP AI News Server
- **Protocol Handler**: Implements MCP protocol via stdio
- **Tool Registry**: Lists available tools and their schemas
- **RSS Integration**: Fetches and parses Hacker News feeds
- **Content Filtering**: Identifies AI-related content
- **Error Handling**: Gracefully handles failures

### External Services
- **Hacker News RSS**: Provides news feed data
- **RSS Parser Library**: Converts RSS/XML to JavaScript objects

## File Structure

```
mcp-ai-news-server/
│
├── src/
│   └── index.ts              # Main server implementation
│       ├── AINewsServer      # Server class
│       │   ├── constructor   # Initialize MCP server
│       │   ├── setupHandlers # Register request handlers
│       │   ├── getAINews     # Tool: fetch AI news
│       │   ├── searchNews    # Tool: search news
│       │   ├── isAIRelated   # Helper: filter AI content
│       │   └── run           # Start server
│       │
│       └── main              # Entry point
│
├── build/                    # Compiled JavaScript
│   └── index.js             # Transpiled from src/index.ts
│
├── node_modules/            # Dependencies
│   ├── @modelcontextprotocol/sdk
│   └── rss-parser
│
└── Configuration Files
    ├── package.json         # Node.js project config
    ├── tsconfig.json        # TypeScript compiler config
    └── README.md            # Documentation
```

## Protocol Details

### JSON-RPC Messages

#### Initialize
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": {},
    "clientInfo": {
      "name": "claude-desktop",
      "version": "1.0.0"
    }
  }
}
```

#### List Tools
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/list",
  "params": {}
}
```

#### Call Tool
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "get_ai_news",
    "arguments": {
      "limit": 10,
      "source": "newest"
    }
  }
}
```

## Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Runtime | Node.js v20+ | JavaScript runtime |
| Language | TypeScript 5+ | Type-safe development |
| Protocol | MCP SDK 1.0 | Model Context Protocol |
| Transport | stdio | Communication channel |
| RSS Parser | rss-parser 3.13 | Parse RSS feeds |
| Data Format | JSON-RPC 2.0 | Message protocol |

## Security Considerations

1. **Read-Only Operations**: Server only reads from public RSS feeds
2. **No Authentication Required**: Public data sources only
3. **No Data Storage**: Stateless operation, no caching
4. **Isolated Process**: Runs as separate Node.js process
5. **stdio Transport**: Isolated communication channel

## Performance Characteristics

- **Cold Start**: ~100-200ms (Node.js + dependencies)
- **RSS Fetch**: ~1-3s (network dependent)
- **Filtering**: ~10-50ms (per 100 items)
- **Response Time**: Typically 1-4s total
- **Memory Usage**: ~50-100MB
- **CPU Usage**: Minimal (I/O bound)

## Extension Points

To extend the server:

1. **Add More Feeds**: Update `FEEDS` object
2. **Custom Filters**: Modify `isAIRelated()` or add new filter functions
3. **New Tools**: Add to `setupHandlers()` and implement handler methods
4. **Caching**: Add in-memory or file-based caching layer
5. **Analytics**: Track usage patterns and popular keywords
