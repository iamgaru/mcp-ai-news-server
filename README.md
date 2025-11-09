# MCP AI News Server

A Model Context Protocol (MCP) server that fetches and filters AI-related news from Hacker News RSS feeds. This server integrates with Claude Desktop to provide real-time AI news directly in your conversations.

## Features

- **AI News Filtering**: Automatically filters Hacker News for AI/ML-related content
- **Custom Search**: Search for specific keywords in recent news
- **Multiple Sources**: Access both newest posts and front page stories
- **MCP Integration**: Works seamlessly with Claude Desktop

## Installation

```bash
# Install dependencies
npm install

# Build the project
npm run build
```

## Available Tools

### 1. `get_ai_news`
Fetches recent AI-related news from Hacker News RSS feed.

**Parameters:**
- `limit` (optional, default: 10): Maximum number of items to return
- `source` (optional, default: "newest"): Feed source - "newest" or "frontpage"

**Example Response:**
```
Found 5 AI-related items:

1. New GPT-4 Model Released
   https://news.ycombinator.com/item?id=123456
   Published: Mon, 09 Nov 2025 10:30:00 GMT

2. Claude 3.5 Improvements
   https://news.ycombinator.com/item?id=123457
   Published: Mon, 09 Nov 2025 09:15:00 GMT
```

### 2. `search_news`
Search for news items matching specific keywords.

**Parameters:**
- `keywords` (required): Keywords to search for (comma-separated)
- `limit` (optional, default: 10): Maximum number of items to return

**Example:**
```
Keywords: "openai, chatgpt"
```

## Testing

### Method 1: Testing with Claude Desktop

#### Step 1: Configure Claude Desktop

Add the server to your Claude Desktop configuration file:

**macOS Location:**
```bash
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Windows Location:**
```
%APPDATA%/Claude/claude_desktop_config.json
```

**Configuration:**
```json
{
  "mcpServers": {
    "ai-news": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-ai-news-server/build/index.js"]
    }
  }
}
```

**Important:** Replace `/absolute/path/to/mcp-ai-news-server` with your actual project path.

To get your absolute path, run:
```bash
pwd
```

#### Step 2: Restart Claude Desktop

Completely quit and restart Claude Desktop for the changes to take effect.

#### Step 3: Verify Installation

In Claude Desktop, look for the hammer icon (🔨) in the input area, which indicates MCP tools are available.

#### Step 4: Test the Tools

Try these prompts in Claude Desktop:

```
Can you get me the latest AI news from Hacker News?
```

```
Search for news about GPT-4 and transformers
```

```
Get AI news from the front page only, limit to 5 items
```

---

### Method 2: Testing with MCP Inspector

The MCP Inspector provides a debugging interface for testing MCP servers.

#### Install MCP Inspector:
```bash
npm install -g @modelcontextprotocol/inspector
```

#### Run Inspector:
```bash
npx @modelcontextprotocol/inspector node build/index.js
```

This will open a web interface where you can:
- View available tools
- Test tool calls with custom parameters
- See request/response logs
- Debug server behavior

---

### Method 3: Testing Standalone (Manual Testing)

You can test the server directly using Node.js with JSON-RPC messages.

#### Create a test script `test.js`:
```javascript
import { spawn } from 'child_process';

const server = spawn('node', ['build/index.js']);

// Send initialize request
const initRequest = {
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'test-client', version: '1.0.0' }
  }
};

server.stdin.write(JSON.stringify(initRequest) + '\n');

// Send list tools request
setTimeout(() => {
  const listToolsRequest = {
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/list',
    params: {}
  };
  server.stdin.write(JSON.stringify(listToolsRequest) + '\n');
}, 1000);

// Send call tool request
setTimeout(() => {
  const callToolRequest = {
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'get_ai_news',
      arguments: { limit: 5, source: 'newest' }
    }
  };
  server.stdin.write(JSON.stringify(callToolRequest) + '\n');
}, 2000);

server.stdout.on('data', (data) => {
  console.log('Response:', data.toString());
});

server.stderr.on('data', (data) => {
  console.error('Server log:', data.toString());
});

setTimeout(() => {
  server.kill();
}, 5000);
```

#### Run the test:
```bash
node test.js
```

---

### Method 4: Testing with curl (JSON-RPC over stdio)

For quick testing, you can send JSON-RPC messages directly:

```bash
# Start the server
node build/index.js

# In another terminal, send a test message (note: this is complex for stdio)
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}' | node build/index.js
```

---

## Development

### Project Structure
```
mcp-ai-news-server/
├── src/
│   └── index.ts          # Main server implementation
├── build/                # Compiled JavaScript (generated)
├── package.json          # Dependencies and scripts
├── tsconfig.json         # TypeScript configuration
└── README.md            # This file
```

### Development Mode
```bash
# Watch mode (rebuild on changes)
npm run dev
```

### Scripts
- `npm run build` - Compile TypeScript to JavaScript
- `npm run start` - Run the compiled server
- `npm run dev` - Build and run in one command

## AI Keywords

The server filters content based on these keywords:
- ai, artificial intelligence
- machine learning, ml
- deep learning
- neural network
- llm, gpt, chatgpt
- claude, gemini
- openai, anthropic
- generative
- transformer
- nlp
- computer vision
- reinforcement learning

## Troubleshooting

### Server not appearing in Claude Desktop

1. **Check config file path**: Ensure you're editing the correct `claude_desktop_config.json`
2. **Verify absolute path**: The path in the config must be absolute, not relative
3. **Check build**: Run `npm run build` to ensure the server is compiled
4. **Restart Claude Desktop**: Completely quit and reopen the application
5. **Check logs**: Look at Claude Desktop's logs for errors

### Finding Claude Desktop Logs

**macOS:**
```bash
~/Library/Logs/Claude/
```

**Windows:**
```
%APPDATA%/Claude/logs/
```

### Testing if server starts correctly

```bash
node build/index.js
# Should output: "AI News MCP Server running on stdio"
# Press Ctrl+C to exit
```

### RSS Feed Issues

If the RSS feeds are slow or unavailable:
- Check your internet connection
- The Hacker News RSS feeds might be temporarily down
- Try again in a few minutes

## Environment

- **Node.js**: v20+ recommended
- **TypeScript**: v5+
- **MCP SDK**: v1.0.0+

## License

MIT

## Contributing

Contributions welcome! Please feel free to submit issues or pull requests.

## Useful Links

- [MCP Documentation](https://modelcontextprotocol.io/)
- [MCP SDK](https://github.com/modelcontextprotocol/sdk)
- [Claude Desktop](https://claude.ai/download)
- [Hacker News RSS](https://hnrss.org/)
