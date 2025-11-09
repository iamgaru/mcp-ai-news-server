# Quick Start Guide

Get your MCP AI News Server running in 3 minutes!

## 🚀 Fast Setup

### 1. Install & Build

```bash
npm install
npm run build
```

### 2. Test the Server

```bash
npm test
```

You should see successful responses from the server showing AI news from Hacker News.

### 3. Connect to Claude Desktop

#### Option A: Automatic Setup (macOS/Linux)

```bash
npm run setup:claude
```

This will:
- Build the server
- Create/update your Claude Desktop config
- Show you the next steps

#### Option B: Manual Setup

**macOS:**
Edit `~/Library/Application Support/Claude/claude_desktop_config.json`

**Windows:**
Edit `%APPDATA%/Claude/claude_desktop_config.json`

Add this configuration:
```json
{
  "mcpServers": {
    "ai-news": {
      "command": "node",
      "args": ["/FULL/PATH/TO/mcp-ai-news-server/build/index.js"]
    }
  }
}
```

**Get your full path:**
```bash
pwd
# Copy the output and use it in the config above
```

### 4. Restart Claude Desktop

**Important:** Completely quit and reopen Claude Desktop (not just close the window).

### 5. Test in Claude Desktop

Look for the hammer icon (🔨) in the input area - this means tools are loaded!

Try these prompts:

```
Get me the latest AI news
```

```
Search for news about GPT-4
```

```
Show me AI news from the front page only
```

## ✅ Verification Checklist

- [ ] `npm install` completed without errors
- [ ] `npm run build` created the `build/` directory
- [ ] `npm test` shows successful responses
- [ ] Claude Desktop config file updated with correct path
- [ ] Claude Desktop completely restarted
- [ ] Hammer icon (🔨) visible in Claude Desktop
- [ ] Server responds to queries in Claude Desktop

## 🐛 Troubleshooting

### Server not showing in Claude Desktop?

1. **Check the config file exists:**
   ```bash
   # macOS
   cat ~/Library/Application\ Support/Claude/claude_desktop_config.json

   # Windows
   type %APPDATA%\Claude\claude_desktop_config.json
   ```

2. **Verify the path is absolute (not relative):**
   ```bash
   # This should exist
   ls /FULL/PATH/TO/mcp-ai-news-server/build/index.js
   ```

3. **Check Claude Desktop logs:**
   ```bash
   # macOS
   tail -f ~/Library/Logs/Claude/mcp*.log
   ```

4. **Test server manually:**
   ```bash
   node build/index.js
   # Should output: "AI News MCP Server running on stdio"
   # Press Ctrl+C to exit
   ```

### npm test fails?

Make sure you've built first:
```bash
npm run build
npm test
```

### RSS feeds not loading?

- Check internet connection
- Try again in a few minutes (Hacker News RSS might be temporarily slow)

## 🎯 Next Steps

Once working, try:
- Asking for specific AI topics
- Requesting different numbers of results
- Comparing newest vs front page results

## 📚 More Information

See [README.md](./README.md) for:
- Detailed testing methods
- Development instructions
- Full API documentation
- Advanced troubleshooting

## 💡 Tips

1. **Keep the build updated:** Run `npm run build` after any code changes
2. **Check logs:** Claude Desktop logs are helpful for debugging
3. **Test locally first:** Use `npm test` before testing in Claude Desktop
4. **Absolute paths:** Always use absolute paths in Claude Desktop config

## 🆘 Still Having Issues?

1. Verify Node.js version: `node --version` (should be v20+)
2. Check if build directory exists: `ls build/`
3. Test the server manually: `npm test`
4. Check Claude Desktop is the latest version
